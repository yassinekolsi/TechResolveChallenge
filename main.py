import os
import time
import json
import shutil
import collections
import threading
import cv2
import numpy as np
import logging
from datetime import datetime, timezone
from flask import Flask, Response
from ultralytics import YOLO
import requests

from privacy_filter import apply_privacy_blur


# ── Reliable MJPEG Stream Reader ──────────────────────────────────────────────

class MJPEGStream:
    """Thread-safe MJPEG reader using requests — reliable on Windows."""

    def __init__(self, url: str, clip_buffer: collections.deque | None = None):
        self.url = url
        self._clip_buffer = clip_buffer  # filled at camera fps for rich clips
        self._frame = None
        self._lock = threading.Lock()
        self._running = False

    def start(self):
        self._running = True
        threading.Thread(target=self._reader, daemon=True).start()
        return self

    def _reader(self):
        while self._running:
            try:
                log.info(f"MJPEGStream connecting to {self.url}")
                resp = requests.get(self.url, stream=True, timeout=10)
                buf = b""
                frame_count = 0
                for chunk in resp.iter_content(chunk_size=8192):
                    if not self._running:
                        break
                    buf += chunk
                    while True:
                        start = buf.find(b"\xff\xd8")
                        if start == -1:
                            buf = buf[-1:] if buf else b""
                            break
                        end = buf.find(b"\xff\xd9", start + 2)
                        if end == -1:
                            buf = buf[start:]
                            break
                        jpg = buf[start:end + 2]
                        buf = buf[end + 2:]
                        arr = cv2.imdecode(np.frombuffer(jpg, dtype=np.uint8), cv2.IMREAD_COLOR)
                        if arr is not None:
                            with self._lock:
                                self._frame = arr
                            # Feed clip buffer at full camera fps
                            if self._clip_buffer is not None:
                                self._clip_buffer.append(arr)
                            frame_count += 1
                            if frame_count == 1:
                                log.info(f"MJPEGStream: first frame from {self.url} shape={arr.shape}")
                resp.close()
            except Exception as e:
                if self._running:
                    log.warning(f"MJPEGStream error ({self.url}): {e} — reconnecting in 1s")
                    time.sleep(1)

    def read(self):
        with self._lock:
            return self._frame.copy() if self._frame is not None else None

    def stop(self):
        self._running = False

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("master_loop")

# ── Camera Configuration ──────────────────────────────────────────────────────
CAMERA_STREAMS = [
    {"id": "CAM-001", "label": "Main Entrance", "url": "http://127.0.0.1:5000/video_feed"},
    # {"id": "CAM-002", "label": "Library Hall", "url": "http://<IP>:5000/video_feed"},
]

INCIDENTS_DIR = "./public/incidents"
LIVE_DETECTIONS_FILE = os.path.join(INCIDENTS_DIR, "live_detections.json")
ALERT_API_URL = os.environ.get("ALERT_API_URL", "http://localhost:3000/api/alerts")
FRONTEND_EMIT_COOLDOWN_SECONDS = int(os.environ.get("FRONTEND_EMIT_COOLDOWN_SECONDS", "8"))
CLIP_BUFFER_FRAMES = 300  # ~10s at ~30fps
PROCESSED_FEED_PORT = int(os.environ.get("PROCESSED_FEED_PORT", "5001"))

# ── Detector Configuration ─────────────────────────────────────────────────────
# Each entry = one specialized model + its alerting behavior.
# Place weights in ./models/ or set hf_id for automatic HuggingFace download.
# Run `python download_models.py` to fetch all available weights.
DETECTOR_CONFIGS = [
    {
        "key": "fight",
        "label": "Fight / Violence",
        "model_path": "models/fight_detection.pt",
        "hf_id": "Musawer14/fight_detection_yolov8",   # auto-downloaded
        "hf_filename": "yolo_small_weights.pt",
        # Substrings matched against model.names (case-insensitive)
        "trigger_classes": ["fight", "violence"],
        "ignore_classes": ["no_fight", "no fight", "non_violence"],
        "incident_type": "SAFETY",
        "incident_severity": "CRITICAL",
        "incident_name": "Fight / Violence",
        "sustained_seconds": 1,        # alert fires after 1s of continuous detection
        "confidence_threshold": 0.40,
    },
]

# ── Shared State ──────────────────────────────────────────────────────────────
_frame_lock = threading.Lock()
_latest_frames: dict[str, bytes] = {}          # cam_id -> JPEG bytes (for MJPEG server)
_latest_detections: dict[str, dict] = {}       # cam_id -> live detection info (for UI)
_sustained_tracker: dict[str, dict] = {}       # "{cam_id}::{detector_key}" -> tracker state
_clip_buffers: dict[str, collections.deque] = {}
_frontend_last_emit: dict[str, float] = {}

_last_cleanup = time.time()
CLEANUP_INTERVAL = 600     # run cleanup every 10 minutes
CLIP_MAX_AGE = 24 * 3600   # delete files older than 24 hours

_last_status_log: dict[str, float] = {}
STATUS_LOG_INTERVAL = 3    # log raw model output every 3 seconds

# ── Processed Feed Flask App ──────────────────────────────────────────────────
_processed_app = Flask("processed_feed")
logging.getLogger("werkzeug").setLevel(logging.WARNING)


def _generate_processed_mjpeg(cam_id: str):
    while True:
        with _frame_lock:
            frame_bytes = _latest_frames.get(cam_id)
        if frame_bytes:
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
            )
        time.sleep(0.03)


@_processed_app.route("/processed_feed")
def processed_feed():
    cam_id = CAMERA_STREAMS[0]["id"] if CAMERA_STREAMS else "unknown"
    return Response(
        _generate_processed_mjpeg(cam_id),
        mimetype="multipart/x-mixed-replace; boundary=frame",
    )


@_processed_app.route("/processed_feed/<cam_id>")
def processed_feed_by_id(cam_id: str):
    return Response(
        _generate_processed_mjpeg(cam_id),
        mimetype="multipart/x-mixed-replace; boundary=frame",
    )


@_processed_app.route("/latest_detection")
def latest_detection():
    with _frame_lock:
        data = dict(_latest_detections)
    resp = Response(json.dumps(data), mimetype="application/json")
    resp.headers["Access-Control-Allow-Origin"] = "*"
    return resp


@_processed_app.route("/latest_detection/<cam_id>")
def latest_detection_by_id(cam_id: str):
    with _frame_lock:
        data = _latest_detections.get(cam_id, {})
    resp = Response(json.dumps(data), mimetype="application/json")
    resp.headers["Access-Control-Allow-Origin"] = "*"
    return resp


@_processed_app.route("/clips/<path:filename>")
def serve_clip(filename: str):
    clip_path = os.path.join(os.path.abspath(INCIDENTS_DIR), filename)
    if not os.path.exists(clip_path):
        return Response("Not found", status=404)
    mime = "video/mp4" if filename.endswith(".mp4") else "video/x-msvideo"
    resp = Response(open(clip_path, "rb").read(), mimetype=mime)
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Cache-Control"] = "public, max-age=3600"
    return resp


def _start_processed_feed_server():
    log.info("Starting processed feed server on http://0.0.0.0:%d/processed_feed", PROCESSED_FEED_PORT)
    _processed_app.run(host="0.0.0.0", port=PROCESSED_FEED_PORT, threaded=True)


# ── Utility Helpers ───────────────────────────────────────────────────────────

def _is_mjpeg_stream(url: str) -> bool:
    try:
        response = requests.get(url, stream=True, timeout=3)
        ct = response.headers.get("Content-Type", "").lower()
        response.close()
        return "multipart/x-mixed-replace" in ct
    except Exception:
        return False


def _safe_wait_key() -> bool:
    try:
        return (cv2.waitKey(1) & 0xFF) == ord("q")
    except cv2.error:
        return False


def _safe_destroy_windows() -> None:
    try:
        cv2.destroyAllWindows()
    except cv2.error:
        pass


def _record_live_detection(cam_id: str, incident_type: str, incident_name: str, confidence: float) -> None:
    os.makedirs(INCIDENTS_DIR, exist_ok=True)
    entry = {
        "id": f"live-{cam_id}-{int(time.time() * 1000)}",
        "device_id": cam_id,
        "type": incident_type,
        "severity": "WARNING" if confidence < 0.9 else "CRITICAL",
        "description": f"{incident_name} detected with {confidence * 100:.1f}% confidence.",
        "status": "UNACKNOWLEDGED",
        "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    existing = []
    if os.path.exists(LIVE_DETECTIONS_FILE):
        try:
            with open(LIVE_DETECTIONS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    existing = data
        except (json.JSONDecodeError, OSError):
            existing = []
    existing.insert(0, entry)
    with open(LIVE_DETECTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(existing[:50], f, indent=2)


def _should_emit_frontend(cam_id: str, incident_type: str) -> bool:
    key = f"{cam_id}::{incident_type}"
    last_time = _frontend_last_emit.get(key)
    now = time.time()
    if last_time is not None and (now - last_time) < FRONTEND_EMIT_COOLDOWN_SECONDS:
        return False
    _frontend_last_emit[key] = now
    return True


def _notify_frontend_alert(
    cam_id: str,
    cam_label: str,
    target: dict,
    conf: float,
    description: str,
    image_url: str | None = None,
    video_url: str | None = None,
) -> None:
    payload = {
        "type": target["type"],
        "severity": target["severity"],
        "camera_id": cam_id,
        "camera_label": cam_label,
        "confidence": conf,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "description": description,
    }
    if image_url:
        payload["image_url"] = image_url
    if video_url:
        payload["video_url"] = video_url
    try:
        resp = requests.post(ALERT_API_URL, json=payload, timeout=4)
        if resp.status_code >= 400:
            log.warning("Alert API failed (%s): %s", resp.status_code, resp.text[:200])
        else:
            log.info("Alert sent for %s on %s", target["type"], cam_label)
    except Exception as e:
        log.warning("Alert API request failed: %s", e)


def _save_video_clip_from_frames(frames: list, cam_id: str, suffix: str = "") -> str | None:
    if not frames:
        log.warning(f"[clip] No frames for {cam_id}, skipping")
        return None
    log.info(f"[clip] Saving {len(frames)} frames for {cam_id}")
    if len(frames) < 3:
        log.warning(f"[clip] Too few frames ({len(frames)}) for {cam_id}, skipping")
        return None
    timestamp = int(time.time())
    filename = f"clip_{cam_id}_{timestamp}{suffix}.mp4"
    filepath = os.path.join(INCIDENTS_DIR, filename)
    try:
        import imageio.v3 as iio
        rgb_frames = np.stack([cv2.cvtColor(f, cv2.COLOR_BGR2RGB) for f in frames])
        iio.imwrite(filepath, rgb_frames, fps=15, codec="libx264", plugin="pyav")
        log.info(f"[clip] Saved: {filepath} ({len(frames)} frames, {os.path.getsize(filepath)//1024}KB)")
        return filename
    except ImportError:
        log.warning("imageio not available, trying legacy fallback")
    except Exception as e:
        log.warning(f"imageio H.264 write failed: {e}")
    try:
        import imageio
        writer = imageio.get_writer(filepath, fps=15, codec="libx264", quality=6)
        for f in frames:
            writer.append_data(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
        writer.close()
        log.info(f"Saved clip (legacy): {filepath}")
        return filename
    except Exception as e:
        log.warning(f"imageio legacy write failed: {e}")
    log.error(f"Could not save video clip for {cam_id}")
    return None


def _cleanup_old_clips():
    global _last_cleanup
    now = time.time()
    if now - _last_cleanup < CLEANUP_INTERVAL:
        return
    _last_cleanup = now
    count = 0
    for f in os.listdir(INCIDENTS_DIR):
        if not (f.startswith("clip_") or f.startswith("incident_")):
            continue
        fpath = os.path.join(INCIDENTS_DIR, f)
        try:
            if now - os.path.getmtime(fpath) > CLIP_MAX_AGE:
                os.remove(fpath)
                count += 1
        except OSError:
            pass
    if count:
        log.info(f"Cleaned up {count} old files (>24h)")


# ── Model Loading ─────────────────────────────────────────────────────────────

def _resolve_class_triggers(model_names: dict, cfg: dict) -> dict:
    """
    Map model class IDs → alert trigger info using cfg's trigger_classes name patterns.
    Matching is substring-based and case-insensitive.
    Returns {class_id: {"class_name", "name", "type", "severity"}}
    """
    trigger_patterns = [c.lower() for c in cfg["trigger_classes"]]
    ignore_patterns = [c.lower() for c in cfg["ignore_classes"]]
    wildcard = "*" in trigger_patterns

    triggers = {}
    for cls_id, cls_name in model_names.items():
        name_lower = cls_name.lower()
        # Explicit ignore takes priority
        if any(ig in name_lower for ig in ignore_patterns):
            continue
        # Match trigger patterns
        non_wildcard = [t for t in trigger_patterns if t != "*"]
        if wildcard or any(t in name_lower for t in non_wildcard):
            triggers[cls_id] = {
                "class_name": cls_name,
                "name": cfg["incident_name"],
                "type": cfg["incident_type"],
                "severity": cfg["incident_severity"],
            }
    return triggers


def _load_models() -> dict:
    """
    Load all detector models. Auto-downloads from HuggingFace where hf_id is set.
    Returns {detector_key: {"model": YOLO, "cfg": dict, "triggers": dict}}
    """
    os.makedirs("models", exist_ok=True)
    loaded = {}

    for cfg in DETECTOR_CONFIGS:
        key = cfg["key"]
        model_path = cfg["model_path"]
        model = None

        # 1. Try loading from local disk first
        if os.path.exists(model_path):
            try:
                model = YOLO(model_path)
                log.info(f"[{key}] Loaded from {model_path} — classes: {list(model.names.values())}")
            except Exception as e:
                log.warning(f"[{key}] Load failed for {model_path}: {e}")

        # 2. Auto-download from HuggingFace if configured
        if model is None and cfg.get("hf_id"):
            try:
                from huggingface_hub import hf_hub_download
                log.info(f"[{key}] Downloading from HuggingFace: {cfg['hf_id']} ...")
                cached = hf_hub_download(
                    repo_id=cfg["hf_id"],
                    filename=cfg.get("hf_filename", "best.pt"),
                )
                shutil.copy2(cached, model_path)
                model = YOLO(model_path)
                log.info(f"[{key}] Downloaded — classes: {list(model.names.values())}")
            except Exception as e:
                log.warning(f"[{key}] HuggingFace download failed: {e}")

        if model is None:
            log.warning(
                f"[{key}] Weights not found at '{model_path}'. "
                f"Run `python download_models.py` or place weights manually."
            )
            continue

        trigger_map = _resolve_class_triggers(model.names, cfg)
        if trigger_map:
            matched = [(v["class_name"], v["name"]) for v in trigger_map.values()]
            log.info(f"[{key}] Trigger classes: {matched}")
        else:
            log.warning(
                f"[{key}] No trigger classes matched model.names={list(model.names.values())}. "
                f"Check trigger_classes in DETECTOR_CONFIGS."
            )

        loaded[key] = {"model": model, "cfg": cfg, "triggers": trigger_map}

    return loaded


# ── Per-Frame Detection ───────────────────────────────────────────────────────

def _run_detector(detector_key: str, detector: dict, frame) -> tuple[list, tuple | None]:
    """
    Run one detector model on a single frame.

    Returns:
      annotations  — list of dicts for drawing bounding boxes
      best         — (conf, trigger_info, box) of highest-confidence trigger, or None
    """
    model = detector["model"]
    cfg = detector["cfg"]
    triggers = detector["triggers"]
    threshold = cfg["confidence_threshold"]

    if not triggers:
        return [], None

    results = model(frame, verbose=False, conf=max(0.1, threshold - 0.2))

    annotations = []
    best_conf = 0.0
    best_trigger = None
    best_box = None

    # ── Classification model (whole-frame label, no boxes) ────────────────────
    if results[0].probs is not None:
        probs = results[0].probs
        cls_id = int(probs.top1)
        conf = float(probs.top1conf)
        cls_name = detector["model"].names.get(cls_id, str(cls_id))

        # Periodic raw confidence log so you can see the model is alive
        now = time.time()
        last = _last_status_log.get(detector_key, 0)
        if now - last >= STATUS_LOG_INTERVAL:
            _last_status_log[detector_key] = now
            log.info(f"[{detector_key}] raw={cls_name} {conf*100:.1f}%  (threshold={threshold*100:.0f}%)")

        if conf >= threshold and cls_id in triggers:
            trigger = triggers[cls_id]
            h, w = frame.shape[:2]
            # Draw a banner at the top of the frame instead of a box
            annotations.append({
                "label": f"{trigger['name']}  {conf*100:.0f}%",
                "conf": conf,
                "box": (0, 0, w, 60),
                "severity": trigger["severity"],
            })
            best_conf = conf
            best_trigger = trigger
            best_box = (0, 0, w, 60)

    # ── Detection model (per-object boxes) ───────────────────────────────────
    else:
        now = time.time()
        last = _last_status_log.get(detector_key, 0)
        if now - last >= STATUS_LOG_INTERVAL:
            _last_status_log[detector_key] = now
            boxes = results[0].boxes
            if boxes is not None and len(boxes):
                top = max(boxes, key=lambda b: float(b.conf[0]))
                top_name = detector["model"].names.get(int(top.cls[0]), "?")
                top_conf = float(top.conf[0])
                log.info(f"[{detector_key}] top={top_name} {top_conf*100:.1f}%  (threshold={threshold*100:.0f}%)")
            else:
                log.info(f"[{detector_key}] no detections this frame  (threshold={threshold*100:.0f}%)")

        for box in results[0].boxes:
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])

            if conf < threshold or cls_id not in triggers:
                continue

            trigger = triggers[cls_id]
            x1, y1, x2, y2 = map(int, box.xyxy[0])

            annotations.append({
                "label": f"{trigger['name']}  {conf*100:.0f}%",
                "conf": conf,
                "box": (x1, y1, x2, y2),
                "severity": trigger["severity"],
            })

            if conf > best_conf:
                best_conf = conf
                best_trigger = trigger
                best_box = (x1, y1, x2, y2)

    best = (best_conf, best_trigger, best_box) if best_trigger else None
    return annotations, best


def _annotate_frame(frame, annotations: list):
    """Draw all active detection boxes on the frame."""
    for ann in annotations:
        x1, y1, x2, y2 = ann["box"]
        color = (0, 0, 255) if ann["severity"] == "CRITICAL" else (0, 140, 255)
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
        label = ann["label"]
        font = cv2.FONT_HERSHEY_SIMPLEX
        (tw, th), _ = cv2.getTextSize(label, font, 0.5, 1)
        cv2.rectangle(frame, (x1, y1 - th - 8), (x1 + tw + 4, y1), color, -1)
        cv2.putText(frame, label, (x1 + 2, y1 - 4), font, 0.5, (255, 255, 255), 1)
    return frame


# ── Sustained-Alert Logic ─────────────────────────────────────────────────────

def _fire_detection_alert(
    detector_key: str,
    cam_id: str,
    trigger_info: dict,
    report_conf: float,
    frame,
    reason: str = "",
) -> None:
    """Save clip + snapshot, store in DB, notify frontend. Runs in background thread."""
    incident_name = trigger_info["name"]
    cam_label = next(
        (c.get("label", cam_id) for c in CAMERA_STREAMS if c["id"] == cam_id), cam_id
    )
    log.info(
        f"[{detector_key}] *** ALERT FIRED: {incident_name} on {cam_id} "
        f"— {report_conf*100:.1f}%{' (' + reason + ')' if reason else ''} ***"
    )

    frozen_frames = list(_clip_buffers.get(cam_id, []))
    frozen_frame = frame.copy()
    frozen_trigger = dict(trigger_info)

    def _bg(
        _cam_id=cam_id, _cam_label=cam_label,
        _frames=frozen_frames, _frame=frozen_frame,
        _trigger=frozen_trigger, _avg=report_conf,
        _name=incident_name, _dkey=detector_key,
    ):
        try:
            clip_filename = _save_video_clip_from_frames(
                _frames, _cam_id, f"_{''.join(c if c.isalnum() or c == '_' else '_' for c in _name)}"
            )
            clip_url = f"/incidents/{clip_filename}" if clip_filename else None

            _record_live_detection(_cam_id, _trigger["type"], _name, _avg)

            safe_frame = apply_privacy_blur(_frame)
            ts = int(time.time())
            snap_name = f"incident_{_cam_id}_{ts}.jpg"
            cv2.imwrite(os.path.join(INCIDENTS_DIR, snap_name), safe_frame)
            snap_url = f"/incidents/{snap_name}"

            target = {"type": _name, "severity": _trigger["severity"]}
            if _should_emit_frontend(_cam_id, _trigger["type"]):
                _notify_frontend_alert(
                    cam_id=_cam_id, cam_label=_cam_label, target=target,
                    conf=_avg,
                    description=f"{_name} detected with {_avg*100:.1f}% confidence.",
                    image_url=snap_url,
                    video_url=clip_url,
                )
            log.info(f"[{_dkey}] Alert complete for {_name} on {_cam_label} — clip={'yes' if clip_url else 'no'}")
        except Exception as e:
            log.error(f"[{_dkey}] Background alert failed: {e}")

    threading.Thread(target=_bg, daemon=True).start()


def _handle_sustained_alert(
    detector_key: str,
    cfg: dict,
    detection: tuple,
    frame,
    cam_id: str,
) -> None:
    """
    Track detection continuity. Fires after cfg['sustained_seconds'].
    Also fires immediately when detection drops if enough evidence was seen.
    """
    now = time.time()
    best_conf, trigger_info, box = detection
    tracker_key = f"{cam_id}::{detector_key}"

    if tracker_key not in _sustained_tracker:
        _sustained_tracker[tracker_key] = {
            "first_seen": now,
            "last_seen": now,
            "fired": False,
            "conf_sum": best_conf,
            "conf_count": 1,
            "conf_max": best_conf,
            "trigger_info": trigger_info,
            "last_frame": frame,
        }
        log.info(
            f"[{detector_key}] Tracking {trigger_info['name']} on {cam_id} "
            f"({best_conf*100:.0f}%)"
        )
        return

    tracker = _sustained_tracker[tracker_key]
    tracker["conf_sum"] += best_conf
    tracker["conf_count"] += 1
    tracker["last_seen"] = now
    tracker["conf_max"] = max(tracker.get("conf_max", best_conf), best_conf)
    tracker["trigger_info"] = trigger_info
    tracker["last_frame"] = frame
    elapsed = now - tracker["first_seen"]

    if elapsed < cfg["sustained_seconds"]:
        return  # still building the window

    if tracker["fired"]:
        _sustained_tracker.pop(tracker_key, None)
        return

    avg_conf = tracker["conf_sum"] / tracker["conf_count"]
    report_conf = tracker["conf_max"]

    if avg_conf < cfg["confidence_threshold"]:
        log.info(
            f"[{detector_key}] Window expired — avg {avg_conf*100:.1f}% below threshold, resetting"
        )
        _sustained_tracker.pop(tracker_key, None)
        return

    tracker["fired"] = True
    _fire_detection_alert(detector_key, cam_id, trigger_info, report_conf, frame, f"sustained {elapsed:.1f}s")


def _flush_tracker_on_gap(detector_key: str, cfg: dict, cam_id: str) -> None:
    """
    Called when no detection is seen for >1.5s.
    If the tracker accumulated enough evidence before the gap, fire before discarding.
    Minimum bar: >= 2 positive frames with avg confidence >= threshold.
    """
    tracker_key = f"{cam_id}::{detector_key}"
    tk = _sustained_tracker.get(tracker_key)
    if not tk:
        return
    if (time.time() - tk.get("last_seen", 0)) <= 1.5:
        return  # gap not long enough yet

    if not tk.get("fired") and tk.get("conf_count", 0) >= 2:
        avg_conf = tk["conf_sum"] / tk["conf_count"]
        if avg_conf >= cfg["confidence_threshold"]:
            tk["fired"] = True
            _fire_detection_alert(
                detector_key, cam_id,
                tk["trigger_info"], tk["conf_max"],
                tk["last_frame"],
                f"gap-flush, {tk['conf_count']} frames",
            )

    _sustained_tracker.pop(tracker_key, None)


# ── Main Loop ─────────────────────────────────────────────────────────────────

def main():
    os.makedirs(INCIDENTS_DIR, exist_ok=True)

    log.info("Loading detector models...")
    detectors = _load_models()

    if not detectors:
        log.error(
            "No detector models loaded. "
            "Run `python download_models.py` or place weights in ./models/ and restart."
        )
        return

    log.info(f"Active detectors: {list(detectors.keys())}")

    feed_thread = threading.Thread(target=_start_processed_feed_server, daemon=True)
    feed_thread.start()

    log.info("Opening camera streams...")
    streams = []
    for cam in CAMERA_STREAMS:
        try:
            if not _is_mjpeg_stream(cam["url"]):
                log.error(
                    "Skipping %s: stream unavailable or not MJPEG (%s)", cam["id"], cam["url"]
                )
                continue
            buf = collections.deque(maxlen=CLIP_BUFFER_FRAMES)
            _clip_buffers[cam["id"]] = buf
            vs = MJPEGStream(cam["url"], clip_buffer=buf).start()
            streams.append({"id": cam["id"], "vs": vs})
            log.info(f"Opened stream for {cam['id']} at {cam['url']}")
        except Exception as e:
            log.error(f"Failed to open stream for {cam['id']}: {e}")

    if not streams:
        log.error("No camera streams available. Exiting.")
        return

    log.info("Master loop running. Press Ctrl+C to stop.")
    try:
        while True:
            _cleanup_old_clips()

            for stream in streams:
                frame = stream["vs"].read()
                if frame is None:
                    stream["_none_logged"] = stream.get("_none_logged", 0) + 1
                    if stream["_none_logged"] % 200 == 1:
                        log.warning(f"[{stream['id']}] still waiting for first frame ({stream['_none_logged']} misses)")
                    continue
                stream["_none_logged"] = 0

                cam_id = stream["id"]
                all_annotations = []
                any_detection = False

                # Run every loaded detector on this frame
                for det_key, detector in detectors.items():
                    annotations, best = _run_detector(det_key, detector, frame)
                    all_annotations.extend(annotations)

                    if best:
                        any_detection = True
                        conf, trigger_info, _ = best
                        # Update live detection state for frontend overlay
                        with _frame_lock:
                            _latest_detections[cam_id] = {
                                "type": trigger_info["type"],
                                "name": trigger_info["name"],
                                "confidence": round(conf * 100, 1),
                                "timestamp": time.time(),
                            }
                        _handle_sustained_alert(det_key, detector["cfg"], best, frame, cam_id)
                    else:
                        _flush_tracker_on_gap(det_key, detector["cfg"], cam_id)

                # If no detector saw anything, clear the live overlay
                if not any_detection:
                    with _frame_lock:
                        _latest_detections.pop(cam_id, None)

                # Annotate frame and push to MJPEG server
                annotated = _annotate_frame(frame.copy(), all_annotations)
                ret, jpeg = cv2.imencode(".jpg", annotated)
                if ret:
                    with _frame_lock:
                        _latest_frames[cam_id] = jpeg.tobytes()

                # Clip buffer is filled by MJPEGStream thread at full camera fps

            if _safe_wait_key():
                break

            time.sleep(0.01)

    except KeyboardInterrupt:
        log.info("Interrupted by user.")
    finally:
        for stream in streams:
            stream["vs"].stop()
        _safe_destroy_windows()
        log.info("Shutdown complete.")


if __name__ == "__main__":
    main()
