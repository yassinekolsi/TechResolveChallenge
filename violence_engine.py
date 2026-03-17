import os
import time
from collections import deque
from datetime import datetime, timezone

import cv2
import requests
import torch
from torchvision.models.video import R3D_18_Weights, r3d_18

# -------------------------------------------------------------
# Configuration
# -------------------------------------------------------------
API_URL = os.getenv("ALERT_API_URL", "http://localhost:3000/api/alerts")
CAMERA_SOURCE = os.getenv("CAMERA_SOURCE", "0")
CAMERA_NAME = os.getenv("CAMERA_NAME", "Camera 01 - Main Entrance")
DEVICE_ID = os.getenv("DEVICE_ID", "")

CLIP_LEN = int(os.getenv("CLIP_LEN", "16"))
THRESHOLD = float(os.getenv("VIOLENCE_THRESHOLD", "0.85"))
MIN_CONSECUTIVE_HITS = int(os.getenv("MIN_CONSECUTIVE_HITS", "3"))
ALERT_COOLDOWN_SEC = float(os.getenv("ALERT_COOLDOWN_SEC", "10"))
ENABLE_PREVIEW = os.getenv("ENABLE_PREVIEW", "1") == "1"

# Kinetics labels are broad; this is a heuristic until a custom violence head is trained.
_class_ids_raw = os.getenv("VIOLENCE_CLASS_IDS", "98,99")
VIOLENCE_CLASS_IDS = [int(part.strip()) for part in _class_ids_raw.split(",") if part.strip()]


def parse_camera_source(value: str):
    """Support webcam index (e.g. '0') and RTSP/HTTP URLs."""
    return int(value) if value.isdigit() else value


def trigger_alert(confidence: float) -> None:
    """Send a violence alert to the Next.js API route."""
    payload = {
        "type": "SAFETY",
        "severity": "CRITICAL",
        "location": CAMERA_NAME,
        "description": f"Potential violence movement detected ({confidence * 100:.1f}%).",
        "confidence": float(confidence),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    if DEVICE_ID:
        payload["deviceId"] = DEVICE_ID

    try:
        response = requests.post(API_URL, json=payload, timeout=1.0)
        if response.ok:
            print(f"ALERT SENT: confidence={confidence:.3f}")
        else:
            print(f"Alert rejected by API: status={response.status_code} body={response.text}")
    except Exception as exc:
        print(f"API unreachable: {exc}")


def main() -> None:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    weights = R3D_18_Weights.DEFAULT
    model = r3d_18(weights=weights).to(device).eval()
    preprocess = weights.transforms()

    frame_buffer = deque(maxlen=CLIP_LEN)
    consecutive_hits = 0
    last_alert_time = 0.0

    cap = cv2.VideoCapture(parse_camera_source(CAMERA_SOURCE))
    if not cap.isOpened():
        raise RuntimeError(f"Unable to open camera source: {CAMERA_SOURCE}")

    print(
        f"Model loaded on {device}; monitoring {CAMERA_NAME}; "
        f"threshold={THRESHOLD}, min_hits={MIN_CONSECUTIVE_HITS}, classes={VIOLENCE_CLASS_IDS}"
    )

    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            frame_tensor = torch.from_numpy(rgb).permute(2, 0, 1)  # (C, H, W)
            frame_buffer.append(frame_tensor)

            score = 0.0
            if len(frame_buffer) == CLIP_LEN:
                clip = torch.stack(list(frame_buffer), dim=0)  # (T, C, H, W)
                input_batch = preprocess(clip).unsqueeze(0).to(device)

                with torch.no_grad():
                    logits = model(input_batch)[0]
                    probs = torch.nn.functional.softmax(logits, dim=0)
                    score = sum(float(probs[class_id].item()) for class_id in VIOLENCE_CLASS_IDS)

                if score > THRESHOLD:
                    consecutive_hits += 1
                else:
                    consecutive_hits = 0

                now = time.time()
                if (
                    consecutive_hits >= MIN_CONSECUTIVE_HITS
                    and now - last_alert_time >= ALERT_COOLDOWN_SEC
                ):
                    trigger_alert(score)
                    last_alert_time = now

            if ENABLE_PREVIEW:
                label = f"score={score:.3f} hits={consecutive_hits}"
                color = (0, 0, 255) if score > THRESHOLD else (0, 255, 0)
                cv2.putText(frame, label, (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2)
                if score > THRESHOLD:
                    cv2.putText(
                        frame,
                        "POTENTIAL VIOLENCE",
                        (20, 70),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.9,
                        (0, 0, 255),
                        2,
                    )
                cv2.imshow("3D Violence Detection", frame)
                if cv2.waitKey(1) & 0xFF == ord("q"):
                    break
    finally:
        cap.release()
        if ENABLE_PREVIEW:
            cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
