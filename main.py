import os
import time
import cv2
import logging
from ultralytics import YOLO
from imutils.video import VideoStream

# Import Agent D's privacy filter
from privacy_filter import apply_privacy_blur

# Import Agent C's database writer
from db_client import insert_incident

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("master_loop")

# -------------------------------------------------------------
# Configuration
# -------------------------------------------------------------
# You can update these with the actual IP cameras Agent E configured.
# We are assuming 3 streams exist, e.g., http://<IP>:5000/video_feed
CAMERA_STREAMS = [
    {"id": "camera-1-desk", "url": "http://127.0.0.1:5000/video_feed"}
    # You can add more cameras below once they are connected on the network:
    # {"id": "camera-2-door", "url": "http://<LAPTOP_B_IP>:5000/video_feed"},
    # {"id": "camera-3-hall", "url": "http://<LAPTOP_C_IP>:5000/video_feed"},
]

# Provide your YOLO weights from Agent D (must be valid .pt paths)
# For the hackathon, we use standard yolov8n.pt as placeholder if custom ones fail
MODEL_PATH = "yolov8n.pt"  

CONFIDENCE_THRESHOLD = 0.80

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


def process_detections(results, frame, cam_id: str):
    """
    Checks YOLO results. If a target incident > 80% confidence is found:
    1. Blurs the image
    2. Saves the image locally
    3. Triggers Agent C's DB insert
    """
    for box in results[0].boxes:
        conf = float(box.conf[0])
        cls_id = int(box.cls[0])

        if conf >= CONFIDENCE_THRESHOLD and cls_id in TARGET_CLASSES:
            target = TARGET_CLASSES[cls_id]
            incident_name = target["name"]
            
            log.info(f"DETECTED {incident_name} on {cam_id} with {conf:.2f} conf!")

            # 1. Apply Privacy Filter (Agent D's Task)
            safe_frame = apply_privacy_blur(frame.copy())
            
            # 2. Save blurred snapshot to be served by Next.js app
            timestamp = int(time.time())
            filename = f"incident_{cam_id}_{timestamp}.jpg"
            filepath = os.path.join(INCIDENTS_DIR, filename)
            cv2.imwrite(filepath, safe_frame)
            
            # 3. Insert to database (Agent C's Task)
            insert_incident(
                device_id=cam_id,
                incident_type=target["type"],
                severity=target["severity"],
                description=f"{incident_name} detected with {conf*100:.1f}% confidence.",
                image_path=filepath,
                estimated_impact="Requires immediate review."
            )

def main():
    # Ensure the incidents directory exists
    os.makedirs(INCIDENTS_DIR, exist_ok=True)
    
    log.info(f"Loading YOLO Model from {MODEL_PATH}...")
    model = YOLO(MODEL_PATH)
    
    # Open streams using imutils VideoStream to avoid frame-lag in decoding
    log.info("Opening network camera streams...")
    streams = []
    for cam in CAMERA_STREAMS:
        try:
            vs = VideoStream(src=cam["url"]).start()
            streams.append({"id": cam["id"], "vs": vs})
            log.info(f"Opened stream for {cam['id']} at {cam['url']}")
        except Exception as e:
            log.error(f"Failed to open stream for {cam['id']}: {e}")

    log.info("Starting Master Loop... Press Ctrl+C to stop.")
    try:
        while True:
            # Iterate through each camera stream continuously
            for stream in streams:
                frame = stream["vs"].read()
                
                if frame is None:
                    continue  # Stream dropped or hasn't loaded frame yet
                
                # Run YOLO inference
                # stream=True isn't for our architecture here, we pass frame directly
                results = model(frame, verbose=False)
                
                process_detections(results, frame, stream["id"])
                
                # Optional: Show preview window for debugging
                # display_frame = results[0].plot()
                # cv2.imshow(f"Preview: {stream['id']}", display_frame)
                
            # Stop condition via UI window
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
                
            # A tiny sleep to prevent CPU pegging if frames are slow
            time.sleep(0.01)

    except KeyboardInterrupt:
        log.info("Interrupted by user.")
    finally:
        # Cleanup properly to avoid dangling threads
        for stream in streams:
            stream["vs"].stop()
        cv2.destroyAllWindows()
        log.info("Shutdown complete.")

if __name__ == "__main__":
    main()
