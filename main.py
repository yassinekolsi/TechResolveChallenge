import os
import time
import json
import collections
import threading
import cv2
import logging
from datetime import datetime, timezone
from flask import Flask, Response
from ultralytics import YOLO
from imutils.video import VideoStream
import requests

# Import Agent D's privacy filter
from privacy_filter import apply_privacy_blur


logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("master_loop")

# -------------------------------------------------------------
# Configuration
# -------------------------------------------------------------
# You can update these with the actual IP cameras Agent E configured.
# We are assuming 3 streams exist, e.g., http://<IP>:5000/video_feed
CAMERA_STREAMS = [
    {"id": "CAM-001", "label": "Main Entrance", "url": "http://127.0.0.1:5000/video_feed"},
    # Add more cameras as they come online:
    # {"id": "CAM-002", "label": "Library Hall", "url": "http://<IP>:5000/video_feed"},
]

# Provide your YOLO weights from Agent D (must be valid .pt paths)
# For the hackathon, we use standard yolov8n.pt as placeholder if custom ones fail
MODEL_PATH = "yolov8n.pt"  

CONFIDENCE_THRESHOLD = 0.80
SUSTAINED_ALERT_THRESHOLD = 0.80   # Average must be above 80% …
SUSTAINED_ALERT_SECONDS = 15        # … for 15 seconds to fire an alert
CLIP_BUFFER_FRAMES = 300            # ~10 seconds of footage at ~30fps
ALERT_API_URL = os.environ.get("ALERT_API_URL", "http://localhost:3000/api/alerts")
FRONTEND_EMIT_COOLDOWN_SECONDS = int(os.environ.get("FRONTEND_EMIT_COOLDOWN_SECONDS", "8"))

# Map YOLO output classes to our incident types (example based on COCO YOLOv8n)
# You should map your custom model's exact targets here (e.g. "Fire", "Fight")
TARGET_CLASSES = {
    # 0 is usually 'person' in COCO - just an example fallback
    0: {"type": "SAFETY", "severity": "WARNING", "name": "Unauthorized Access"},
    # Below is what a custom model would look like:
    # 1: {"type": "ENVIRONMENTAL", "severity": "CRITICAL", "name": "Fire / Smoke"},
    # 2: {"type": "SAFETY", "severity": "CRITICAL", "name": "Violence / Fight"},
}

INCIDENTS_DIR = "./public/incidents"
LIVE_DETECTIONS_FILE = os.path.join(INCIDENTS_DIR, "live_detections.json")
_frontend_last_emit: dict[str, float] = {}

# ── Processed frame serving ──────────────────────────────────────
# Thread-safe storage for the latest annotated frame per camera.
_frame_lock = threading.Lock()
_latest_frames: dict[str, bytes] = {}  # cam_id -> JPEG bytes

# ── Real-time detection state (for frontend live confidence sync) ──
_latest_detections: dict[str, dict] = {}  # cam_id -> {type, name, confidence, timestamp}

# ── Sustained detection tracker ──────────────────────────────────
_sustained_tracker: dict[str, dict] = {}

# ── Circular frame buffer for video clip recording ───────────
# Stores the last ~10s of raw frames per camera
_clip_buffers: dict[str, collections.deque] = {}

_processed_app = Flask("processed_feed")
# Suppress Flask dev-server warning banner
_processed_app_log = logging.getLogger("werkzeug")
_processed_app_log.setLevel(logging.WARNING)

PROCESSED_FEED_PORT = int(os.environ.get("PROCESSED_FEED_PORT", "5001"))


def _generate_processed_mjpeg(cam_id: str):
    """Yield the latest annotated JPEG frame for a given camera."""
    while True:
        with _frame_lock:
            frame_bytes = _latest_frames.get(cam_id)
        if frame_bytes:
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n"
            )
        time.sleep(0.03)  # ~30 fps cap


@_processed_app.route("/processed_feed")
def processed_feed():
    """Serve the processed MJPEG stream for the first camera."""
    cam_id = CAMERA_STREAMS[0]["id"] if CAMERA_STREAMS else "unknown"
    return Response(
        _generate_processed_mjpeg(cam_id),
        mimetype="multipart/x-mixed-replace; boundary=frame",
    )


@_processed_app.route("/processed_feed/<cam_id>")
def processed_feed_by_id(cam_id: str):
    """Serve the processed MJPEG stream for a specific camera."""
    return Response(
        _generate_processed_mjpeg(cam_id),
        mimetype="multipart/x-mixed-replace; boundary=frame",
    )


@_processed_app.route("/latest_detection")
def latest_detection():
    """Return the latest real-time detection info as JSON (polled by frontend)."""
    with _frame_lock:
        data = dict(_latest_detections)
    resp = Response(
        json.dumps(data),
        mimetype="application/json",
    )
    resp.headers["Access-Control-Allow-Origin"] = "*"
    return resp


@_processed_app.route("/latest_detection/<cam_id>")
def latest_detection_by_id(cam_id: str):
    """Return the latest detection for a specific camera."""
    with _frame_lock:
        data = _latest_detections.get(cam_id, {})
    resp = Response(
        json.dumps(data),
        mimetype="application/json",
    )
    resp.headers["Access-Control-Allow-Origin"] = "*"
    return resp


@_processed_app.route("/clips/<path:filename>")
def serve_clip(filename: str):
    """Serve a locally saved incident video clip."""
    clip_path = os.path.join(os.path.abspath(INCIDENTS_DIR), filename)
    if not os.path.exists(clip_path):
        return Response("Not found", status=404)
    # Detect MIME type from extension
    mime = "video/mp4" if filename.endswith(".mp4") else "video/x-msvideo"
    resp = Response(
        open(clip_path, "rb").read(),
        mimetype=mime,
    )
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Cache-Control"] = "public, max-age=3600"
    return resp


def _start_processed_feed_server():
    """Run the processed-feed Flask server in a daemon thread."""
    log.info("Starting processed feed server on http://0.0.0.0:%d/processed_feed", PROCESSED_FEED_PORT)
    _processed_app.run(host="0.0.0.0", port=PROCESSED_FEED_PORT, threaded=True)


def _is_mjpeg_stream(url: str) -> bool:
    """Quick probe to ensure the stream endpoint is actually multipart MJPEG."""
    try:
        response = requests.get(url, stream=True, timeout=3)
        content_type = response.headers.get("Content-Type", "").lower()
        response.close()
        return "multipart/x-mixed-replace" in content_type
    except Exception:
        return False


def _safe_wait_key() -> bool:
    """Return True when 'q' is pressed, False otherwise.

    In headless OpenCV builds, waitKey is unavailable; in that case we keep running.
    """
    try:
        return (cv2.waitKey(1) & 0xFF) == ord("q")
    except cv2.error:
        return False


def _safe_destroy_windows() -> None:
    """Destroy OpenCV windows when GUI support exists."""
    try:
        cv2.destroyAllWindows()
    except cv2.error:
        pass


def _record_live_detection(cam_id: str, incident_type: str, incident_name: str, confidence: float) -> None:
    """Persist recent detections for frontend fallback rendering."""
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
    recent = existing[:50]
    with open(LIVE_DETECTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(recent, f, indent=2)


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
            log.info("Alert sent to API for %s (%s)", cam_label, target["type"])
    except Exception as e:
        log.warning("Alert API request failed: %s", e)


def _annotate_frame(frame, results, cam_id: str):
    """
    Draw YOLO bounding boxes, labels, and confidence on the frame.
    Returns the annotated frame (mutates in-place for speed).
    """
    for box in results[0].boxes:
        conf = float(box.conf[0])
        cls_id = int(box.cls[0])

        if cls_id not in TARGET_CLASSES:
            continue

        target = TARGET_CLASSES[cls_id]
        # Get bounding box coordinates (x1, y1, x2, y2)
        x1, y1, x2, y2 = map(int, box.xyxy[0])

        # Colors: CRITICAL = red, WARNING = orange
        if target["severity"] == "CRITICAL":
            color = (0, 0, 255)       # BGR red
        else:
            color = (0, 140, 255)     # BGR orange

        # Draw bounding box
        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)

        # Draw label background + text
        label = f"{target['name']} {conf*100:.1f}%"
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = 0.5
        thickness = 1
        (tw, th), baseline = cv2.getTextSize(label, font, font_scale, thickness)
        # Label background
        cv2.rectangle(frame, (x1, y1 - th - 8), (x1 + tw + 4, y1), color, -1)
        # Label text (white on colored background)
        cv2.putText(frame, label, (x1 + 2, y1 - 4), font, font_scale, (255, 255, 255), thickness)

    return frame


def _save_video_clip_from_frames(frames: list, cam_id: str, suffix: str = "") -> str | None:
    """Save pre-captured frames as a browser-playable H.264 MP4 clip using imageio."""
    if not frames or len(frames) < 10:
        return None
    timestamp = int(time.time())
    filename = f"clip_{cam_id}_{timestamp}{suffix}.mp4"
    filepath = os.path.join(INCIDENTS_DIR, filename)

    try:
        import imageio.v3 as iio
        # Convert BGR (OpenCV) to RGB (imageio) and write H.264 MP4
        rgb_frames = [cv2.cvtColor(f, cv2.COLOR_BGR2RGB) for f in frames]
        iio.imwrite(
            filepath,
            rgb_frames,
            fps=15,
            codec="libx264",
            plugin="pyav",
        )
        file_size = os.path.getsize(filepath)
        log.info(f"Saved video clip (H.264 via imageio): {filepath} ({len(frames)} frames, {file_size//1024}KB)")
        return filename
    except ImportError:
        log.warning("imageio not available, trying imageio-ffmpeg fallback")
    except Exception as e:
        log.warning(f"imageio H.264 write failed: {e}")

    # Fallback: try imageio with ffmpeg backend
    try:
        import imageio
        writer = imageio.get_writer(filepath, fps=15, codec="libx264", quality=6)
        for f in frames:
            writer.append_data(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
        writer.close()
        file_size = os.path.getsize(filepath)
        log.info(f"Saved video clip (H.264 via imageio legacy): {filepath} ({len(frames)} frames, {file_size//1024}KB)")
        return filename
    except Exception as e:
        log.warning(f"imageio legacy write failed: {e}")

    log.error(f"Could not save video clip for {cam_id} — all methods failed")
    return None


_last_cleanup = time.time()
CLEANUP_INTERVAL = 600  # 10 minutes
CLIP_MAX_AGE = 24 * 3600  # 24 hours

def _cleanup_old_clips():
    """Delete video clips and snapshots older than 24 hours."""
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
            age = now - os.path.getmtime(fpath)
            if age > CLIP_MAX_AGE:
                os.remove(fpath)
                count += 1
        except OSError:
            pass
    if count:
        log.info(f"Cleaned up {count} old clip/snapshot files (>24h)")


def process_detections(results, frame, cam_id: str):
    """
    Two-tier detection:
    - Any frame >= 80%: update real-time detection state (for live UI sync)
    - After 15s window: fire alert if AVERAGE confidence >= 90%
    """
    now = time.time()
    best_conf = 0.0
    best_target = None
    best_cls = -1

    for box in results[0].boxes:
        conf = float(box.conf[0])
        cls_id = int(box.cls[0])

        if conf >= CONFIDENCE_THRESHOLD and cls_id in TARGET_CLASSES:
            if conf > best_conf:
                best_conf = conf
                best_target = TARGET_CLASSES[cls_id]
                best_cls = cls_id

    # ── Update real-time detection state (always, for live UI) ─────
    if best_target:
        with _frame_lock:
            _latest_detections[cam_id] = {
                "type": best_target["type"],
                "name": best_target["name"],
                "confidence": round(best_conf * 100, 1),
                "timestamp": now,
            }

        log.info(
            f"DETECTED {best_target['name']} on {cam_id} with {best_conf * 100:.1f}% confidence"
        )
    else:
        # No detection above threshold — clear the tracker for this camera
        keys_to_clear = [k for k in _sustained_tracker if k.startswith(f"{cam_id}::")]
        for k in keys_to_clear:
            del _sustained_tracker[k]
        # Clear real-time detection
        with _frame_lock:
            _latest_detections.pop(cam_id, None)
        return

    # ── Sustained alert logic: track ALL detections, fire if avg >= 90% after 15s ──
    tracker_key = f"{cam_id}::{best_cls}"

    if tracker_key not in _sustained_tracker:
        _sustained_tracker[tracker_key] = {
            "first_seen": now,
            "fired": False,
            "conf_sum": best_conf,
            "conf_count": 1,
        }
        log.info(
            f"Sustained tracking STARTED for {best_target['name']} on {cam_id} ({best_conf*100:.1f}%)"
        )
    else:
        tracker = _sustained_tracker[tracker_key]
        tracker["conf_sum"] += best_conf
        tracker["conf_count"] += 1
        elapsed = now - tracker["first_seen"]

        if elapsed >= SUSTAINED_ALERT_SECONDS and not tracker["fired"]:
            avg_conf = tracker["conf_sum"] / tracker["conf_count"]

            if avg_conf >= SUSTAINED_ALERT_THRESHOLD:
                # Average is above threshold — FIRE the alert!
                tracker["fired"] = True
                incident_name = best_target["name"]
                log.info(
                    f"SUSTAINED ALERT FIRED: {incident_name} on {cam_id} — avg {avg_conf*100:.1f}% over {elapsed:.1f}s ({tracker['conf_count']} readings)"
                )

                # Snapshot data for background thread (don't block camera loop)
                frozen_frames = list(_clip_buffers.get(cam_id, []))
                frozen_frame = frame.copy()
                frozen_target = dict(best_target)
                frozen_avg = avg_conf
                # Resolve camera label from CAMERA_STREAMS config
                cam_label = next(
                    (c.get("label", cam_id) for c in CAMERA_STREAMS if c["id"] == cam_id),
                    cam_id,
                )

                def _fire_alert_bg(
                    _cam_id=cam_id,
                    _cam_label=cam_label,
                    _frames=frozen_frames,
                    _frame=frozen_frame,
                    _target=frozen_target,
                    _avg=frozen_avg,
                    _name=incident_name,
                ):
                    """Background thread: encode video, save snapshot, post to /api/alerts."""
                    try:
                        # 1. Save video clip
                        clip_filename = _save_video_clip_from_frames(
                            _frames, _cam_id, f"_{_name.replace(' ', '_')}"
                        )
                        # Clips are in public/incidents/ so Next.js serves them directly
                        clip_url = (
                            f"/incidents/{clip_filename}"
                            if clip_filename else None
                        )

                        _record_live_detection(_cam_id, _target["type"], _name, _avg)

                        # 2. Apply Privacy Filter
                        safe_frame = apply_privacy_blur(_frame)

                        # 3. Save blurred snapshot
                        ts = int(time.time())
                        snap_name = f"incident_{_cam_id}_{ts}.jpg"
                        snap_path = os.path.join(INCIDENTS_DIR, snap_name)
                        cv2.imwrite(snap_path, safe_frame)
                        # Local URL accessible to browser via Next.js public folder
                        snap_url = f"/incidents/{snap_name}"

                        # 4. Build description
                        desc = f"{_name} detected with {_avg*100:.1f}% confidence."

                        # 5. POST to /api/alerts → writes to SQLite
                        if _should_emit_frontend(_cam_id, _target["type"]):
                            _notify_frontend_alert(
                                cam_id=_cam_id,
                                cam_label=_cam_label,
                                target=_target,
                                conf=_avg,
                                description=desc,
                                image_url=snap_url,
                                video_url=clip_url,
                            )
                        log.info(f"Alert processing complete for {_name} on {_cam_label}")
                    except Exception as e:
                        log.error(f"Background alert processing failed: {e}")

                t = threading.Thread(target=_fire_alert_bg, daemon=True)
                t.start()
            else:
                # Average below 90% after 15s — reset and start a new window
                log.info(
                    f"Sustained window expired for {best_target['name']} on {cam_id} — avg {avg_conf*100:.1f}% < 90%, resetting"
                )
                _sustained_tracker.pop(tracker_key, None)

def main():
    # Ensure the incidents directory exists
    os.makedirs(INCIDENTS_DIR, exist_ok=True)
    
    log.info(f"Loading YOLO Model from {MODEL_PATH}...")
    model = YOLO(MODEL_PATH)
    
    # Start the processed-feed server in a daemon thread
    feed_thread = threading.Thread(target=_start_processed_feed_server, daemon=True)
    feed_thread.start()
    
    # Open streams using imutils VideoStream to avoid frame-lag in decoding
    log.info("Opening network camera streams...")
    streams = []
    for cam in CAMERA_STREAMS:
        try:
            if not _is_mjpeg_stream(cam["url"]):
                log.error(
                    "Skipping %s: stream endpoint is unavailable or not MJPEG (%s)",
                    cam["id"],
                    cam["url"],
                )
                continue
            vs = VideoStream(src=cam["url"]).start()
            streams.append({"id": cam["id"], "vs": vs})
            log.info(f"Opened stream for {cam['id']} at {cam['url']}")
        except Exception as e:
            log.error(f"Failed to open stream for {cam['id']}: {e}")

    log.info("Starting Master Loop... Press Ctrl+C to stop.")
    try:
        while True:
            # Periodic cleanup of old clips/snapshots (>24h)
            _cleanup_old_clips()
            
            # Iterate through each camera stream continuously
            for stream in streams:
                frame = stream["vs"].read()
                
                if frame is None:
                    continue  # Stream dropped or hasn't loaded frame yet
                
                # Run YOLO inference
                results = model(frame, verbose=False)
                
                # Draw bounding boxes on frame for the processed feed
                annotated = _annotate_frame(frame.copy(), results, stream["id"])
                
                # Encode and store for the MJPEG server (thread-safe)
                ret, jpeg = cv2.imencode(".jpg", annotated)
                if ret:
                    with _frame_lock:
                        _latest_frames[stream["id"]] = jpeg.tobytes()
                
                # Store raw frame in circular buffer for video clip recording
                cam_id = stream["id"]
                if cam_id not in _clip_buffers:
                    _clip_buffers[cam_id] = collections.deque(maxlen=CLIP_BUFFER_FRAMES)
                _clip_buffers[cam_id].append(frame.copy())
                
                # Process detections for DB insert / alerts (uses original frame)
                process_detections(results, frame, cam_id)
                
            # Stop condition via UI window (if OpenCV GUI is available)
            if _safe_wait_key():
                break
                
            # A tiny sleep to prevent CPU pegging if frames are slow
            time.sleep(0.01)

    except KeyboardInterrupt:
        log.info("Interrupted by user.")
    finally:
        # Cleanup properly to avoid dangling threads
        for stream in streams:
            stream["vs"].stop()
        _safe_destroy_windows()
        log.info("Shutdown complete.")

if __name__ == "__main__":
    main()
