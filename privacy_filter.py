import cv2

def apply_privacy_blur(frame):
    """
    Finds faces in a given frame and blurs them to enforce privacy.
    Uses Haar Cascade, which is lightweight and fast for CPU processing.
    """
    # Load the pre-trained Haar Cascade classifier for face detection
    # `cv2.data.haarcascades` provides the path to where OpenCV stores these models.
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    
    # Convert image to grayscale as required by Haar Cascade
    gray_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    
    # Detect faces in the frame
    # scaleFactor=1.1, minNeighbors=5 are standard reliable parameters
    faces = face_cascade.detectMultiScale(
        gray_frame, 
        scaleFactor=1.1, 
        minNeighbors=5, 
        minSize=(30, 30)
    )
    
    # Loop over all detected faces and blur them
    for (x, y, w, h) in faces:
        # Extract the face Region of Interest (ROI)
        face_roi = frame[y:y+h, x:x+w]
        
        # Apply intense Gaussian blur to obscure identity
        # (99, 99) is the kernel size (must be odd), 30 is the standard deviation
        blurred_face = cv2.GaussianBlur(face_roi, (99, 99), 30)
        
        # Put the blurred face back into the original frame
        frame[y:y+h, x:x+w] = blurred_face
        
    return frame

if __name__ == "__main__":
    # Standard test logic for the function
    print("Testing apply_privacy_blur on live camera or sample image...")
    # This block can be used by Agent F to plug into their pipeline
