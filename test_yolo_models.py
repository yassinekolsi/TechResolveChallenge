from ultralytics import YOLO
import cv2

def test_yolo_model(model_path, image_path, output_path):
    """
    Tests a pre-trained YOLOv8 Nano model on a given JPEG image and saves the result.
    
    1. Download YOLOv8n (.pt) weights from Roboflow Universe for constraints:
       - Fire/Smoke
       - Violence/Fights
       - Litter/Waste
    2. Pass the model path and test image here to verify.
    """
    try:
        print(f"Loading weights from {model_path}...")
        model = YOLO(model_path)
        
        print(f"Running inference on {image_path}...")
        results = model(image_path)
        
        # results[0] contains the predictions for the first (and only) image
        annotated_frame = results[0].plot()
        
        cv2.imwrite(output_path, annotated_frame)
        print(f"Success! Saved annotated image to {output_path}")
        
    except Exception as e:
        print(f"Failed to run model: {e}")

if __name__ == "__main__":
    # -------------------------------------------------------------
    # Instructions for Roboflow Weights Download:
    # Go to https://universe.roboflow.com/
    # 1. Search for 'Fire and Smoke YOLOv8' - Download .pt weights
    # 2. Search for 'Violence Detection YOLOv8' - Download .pt weights
    # 3. Search for 'Litter Waste YOLOv8' - Download .pt weights
    # 
    # Place those weights in the workspace and edit the paths below:
    # -------------------------------------------------------------
    
    # EXAMPLE USAGE (Uncomment and edit paths once .pt files are ready)
    
    # Fire/Smoke Test
    # test_yolo_model('weights/yolov8n_fire_smoke.pt', 'tests/fire_test.jpg', 'tests/fire_result.jpg')
    
    # Violence/Fights Test
    # test_yolo_model('weights/yolov8n_violence.pt', 'tests/violence_test.jpg', 'tests/violence_result.jpg')
    
    # Litter/Waste Test
    # test_yolo_model('weights/yolov8n_litter.pt', 'tests/litter_test.jpg', 'tests/litter_result.jpg')
    
    pass
