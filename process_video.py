import os
import cv2
import time
import argparse
import logging
from ultralytics import YOLO

# Import our custom modules
from privacy_filter import apply_privacy_blur
from db_client import insert_incident

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("video_tester")

# -------------------------------------------------------------
# Configuration mirroring main.py
# -------------------------------------------------------------
MODEL_PATH = "yolov8n.pt"  
CONFIDENCE_THRESHOLD = 0.80

TARGET_CLASSES = {
    # 0 is usually 'person' in standard YOLO
    0: {"type": "SAFETY", "severity": "WARNING", "name": "Unauthorized Access"},
    # Below map to custom classes once ready:
    # 1: {"type": "ENVIRONMENTAL", "severity": "CRITICAL", "name": "Fire / Smoke"},
    # 2: {"type": "SAFETY", "severity": "CRITICAL", "name": "Violence / Fight"},
}

INCIDENTS_DIR = "./public/incidents"

def process_video(video_path: str, output_path: str = None):
    """
    Processes a pre-recorded video file frame by frame using YOLOv8.
    Automatically logs incidents and saves a blurred output video if requested.
    """
    if not os.path.exists(video_path):
        log.error(f"Video file not found: {video_path}")
        return

    os.makedirs(INCIDENTS_DIR, exist_ok=True)
    
    log.info(f"Loading YOLO Model from {MODEL_PATH}...")
    model = YOLO(MODEL_PATH)
    
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        log.error(f"Failed to open video: {video_path}")
        return
        
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = int(cap.get(cv2.CAP_PROP_FPS))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    
    log.info(f"Video loaded: {width}x{height} @ {fps}fps ({total_frames} frames)")
    
    out = None
    if output_path:
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
        log.info(f"Saving output to: {output_path}")

    frame_count = 0
    incidents_detected = 0

    try:
        while True:
            ret, frame = cap.read()
            if not ret:
                break
                
            frame_count += 1
            
            # Run inference
            results = model(frame, verbose=False)
            
            # Draw base YOLO boxes on our tracking frame
            display_frame = results[0].plot()

            # Process detections
            for box in results[0].boxes:
                conf = float(box.conf[0])
                cls_id = int(box.cls[0])

                if conf >= CONFIDENCE_THRESHOLD and cls_id in TARGET_CLASSES:
                    target = TARGET_CLASSES[cls_id]
                    incident_name = target["name"]
                    
                    log.info(f"Frame {frame_count}: DETECTED {incident_name} ({conf*100:.1f}%)")
                    incidents_detected += 1
                    
                    # 1. Apply Privacy Blur
                    safe_frame = apply_privacy_blur(frame.copy())
                    
                    # 2. Extract timestamp and save snapshot
                    timestamp = int(time.time())
                    filename = f"vid_incident_{frame_count}_{timestamp}.jpg"
                    filepath = os.path.join(INCIDENTS_DIR, filename)
                    cv2.imwrite(filepath, safe_frame)
                    
                    # 3. Insert into Database
                    inserted = insert_incident(
                        device_id="test-video-feed",
                        incident_type=target["type"],
                        severity=target["severity"],
                        description=f"Recorded Video: {incident_name} detected with {conf*100:.1f}% confidence.",
                        image_path=filepath,
                        estimated_impact="Requires review (from video source)."
                    )
                    
                    if inserted:
                        log.info(f"✅ Saved to DB: {filename}")
                        
            if out:
                # Let's apply privacy to the output video frames as well
                out.write(apply_privacy_blur(display_frame))

            # Show progress every 50 frames
            if frame_count % 50 == 0:
                log.info(f"Processing... {frame_count}/{total_frames} frames done.")

    except KeyboardInterrupt:
        log.warning("Interrupted by user!")
    finally:
        cap.release()
        if out:
            out.release()
        log.info(f"Finished processing. Total incidents triggered: {incidents_detected}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test YOLOv8 on a local video file")
    parser.add_argument("video_path", type=str, help="Path to the input video file (e.g., test.mp4)")
    parser.add_argument("--output", "-o", type=str, default=None, help="Optional path to save annotated output video")
    
    args = parser.parse_args()
    
    # We enforce a small sleep to ensure DB client throttling starts clean
    time.sleep(1)
    
    process_video(args.video_path, args.output)