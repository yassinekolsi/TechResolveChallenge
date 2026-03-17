"""
EyeQ - Model Weight Downloader
================================
Run this once before starting the backend:

    python download_models.py

All models are pulled from HuggingFace Hub automatically.
"""

import os
import shutil

MODELS_DIR = "models"
os.makedirs(MODELS_DIR, exist_ok=True)

# (dest_filename, hf_repo_id, hf_filename, label)
MODELS = [
    (
        "fight_detection.pt",
        "Musawer14/fight_detection_yolov8",
        "yolo_small_weights.pt",
        "Fight / Violence",
    ),
    (
        "litter_detection.pt",
        "esapzoi/litter-detection-yolov8",
        "best.pt",
        "Litter / Trash",
    ),
    (
        "fire_detection.pt",
        "Mehedi-2-96/fire-smoke-detection-yolo",
        "fire_smoke_yolov8s_model.pt",
        "Fire / Smoke",
    ),
    (
        "fall_detection.pt",
        "kamalchibrani/yolov8_fall_detection_25",
        "best.pt",
        "Person Fall",
    ),
]


def download_model(dest_filename, repo_id, hf_filename, label):
    dest = os.path.join(MODELS_DIR, dest_filename)

    if os.path.exists(dest):
        size_mb = os.path.getsize(dest) / 1024 / 1024
        print(f"  [SKIP] {label} - already at {dest} ({size_mb:.1f} MB)")
        return True

    print(f"  [DL] {label}  <-  {repo_id}/{hf_filename}")
    try:
        from huggingface_hub import hf_hub_download
        cached = hf_hub_download(repo_id=repo_id, filename=hf_filename)
        shutil.copy2(cached, dest)
        size_mb = os.path.getsize(dest) / 1024 / 1024
        print(f"      Saved -> {dest}  ({size_mb:.1f} MB)")
        return True
    except Exception as e:
        print(f"      ERROR: {e}")
        print(f"      Manual: https://huggingface.co/{repo_id}")
        print(f"      Download '{hf_filename}' -> {dest}")
        return False


def main():
    print("\nEyeQ - Downloading model weights\n")

    try:
        from huggingface_hub import hf_hub_download as _check; del _check
    except ImportError:
        print("ERROR: huggingface_hub not installed.")
        print("Run:  pip install huggingface_hub")
        return

    results = {}
    for dest_filename, repo_id, hf_filename, label in MODELS:
        ok = download_model(dest_filename, repo_id, hf_filename, label)
        results[label] = ok
        print()

    print("=" * 50)
    ready = [l for l, ok in results.items() if ok]
    missing = [l for l, ok in results.items() if not ok]

    for label in ready:
        print(f"  [OK]   {label}")
    for label in missing:
        print(f"  [FAIL] {label}  (see errors above)")

    print()
    if missing:
        print(f"{len(missing)} model(s) failed - EyeQ will skip them at startup.")
    else:
        print("All models ready. Run `python run_backend.py` to start EyeQ.")


if __name__ == "__main__":
    main()
