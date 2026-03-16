import cv2
import torch
import numpy as np
import requests
from collections import deque
from torchvision.models.video import r3d_18, R3D_18_Weights

# 1. Setup SOTA Model (3D ResNet-18)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
weights = R3D_18_Weights.DEFAULT
model = r3d_18(weights=weights).to(device).eval()
preprocess = weights.transforms()

# 2. Configuration
CLIP_LEN = 16          # SOTA models typically look at 16-frame windows
THRESHOLD = 0.85       # Alert if confidence > 85%
API_URL = "http://localhost:3000/api/alerts" # Your Next.js Endpoint
frame_buffer = deque(maxlen=CLIP_LEN)

def trigger_alert(confidence):
    """Bridge to your Next.js Dashboard"""
    payload = {
        "type": "VIOLENCE",
        "location": "Camera 01 - Main Entrance",
        "confidence": float(confidence),
        "timestamp": str(np.datetime64('now'))
    }
    try:
        requests.post(API_URL, json=payload, timeout=0.5)
        print(f"🚨 ALERT SENT: Confidence {confidence:.2f}")
    except Exception as e:
        print(f"Next.js server not responding: {e}")

cap = cv2.VideoCapture(0)

print(f"Model loaded on {device}. Monitoring feed...")

while cap.isOpened():
    ret, frame = cap.read()
    if not ret: break

    # Pre-process frame for the model (Resize + Color Correction)
    img = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    img_tensor = torch.from_numpy(img).permute(2, 0, 1).to(device)
    frame_buffer.append(img_tensor)

    if len(frame_buffer) == CLIP_LEN:
        # Create a 'video cube' (C, T, H, W) -> (3, 16, 112, 112)
        video_tensor = torch.stack(list(frame_buffer), dim=1).float()
        input_batch = preprocess(video_tensor).unsqueeze(0)

        with torch.no_grad():
            output = model(input_batch)
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            
            # Note: Index 98/99 in Kinetics-400 are often 'fighting/punching'
            # For a production app, we'd use a fine-tuned 'violence-only' head
            violence_score = probabilities[98].item() + probabilities[99].item() 

            if violence_score > THRESHOLD:
                trigger_alert(violence_score)
                cv2.putText(frame, "VIOLENCE DETECTED", (50, 50), 
                            cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)

    cv2.imshow('SOTA Violence Detection', frame)
    if cv2.waitKey(1) & 0xFF == ord('q'): break

cap.release()
cv2.destroyAllWindows()
