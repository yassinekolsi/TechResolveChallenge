import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def stream_output(proc: subprocess.Popen, label: str) -> None:
    """Stream process output with a readable label prefix."""
    assert proc.stdout is not None
    for line in proc.stdout:
        print(f"[{label}] {line.rstrip()}")


def start_process(script_name: str, label: str) -> subprocess.Popen:
    script_path = ROOT / script_name
    if not script_path.exists():
        raise FileNotFoundError(f"Required script not found: {script_path}")

    return subprocess.Popen(
        [sys.executable, str(script_path)],
        cwd=str(ROOT),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )


def terminate_process(proc: subprocess.Popen, label: str) -> None:
    if proc.poll() is not None:
        return

    print(f"Stopping {label}...")
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        print(f"Force killing {label}...")
        proc.kill()


def main() -> int:
    print("Starting backend services...")
    print(f"Python: {sys.executable}")
    print("Camera stream: camera_stream.py")
    print("Detector: main.py")
    print("\nDetection confidence is shown as a percentage in [DETECTOR] logs.\n")

    camera_proc = None
    detector_proc = None

    try:
        camera_proc = start_process("camera_stream.py", "CAMERA")
        detector_proc = start_process("main.py", "DETECTOR")

        camera_thread = threading.Thread(
            target=stream_output, args=(camera_proc, "CAMERA"), daemon=True
        )
        detector_thread = threading.Thread(
            target=stream_output, args=(detector_proc, "DETECTOR"), daemon=True
        )
        camera_thread.start()
        detector_thread.start()

        print("Backend started. Press Ctrl+C to stop both services.")

        while True:
            camera_code = camera_proc.poll()
            detector_code = detector_proc.poll()

            if camera_code is not None:
                print(f"[CAMERA] exited with code {camera_code}")
                return camera_code

            if detector_code is not None:
                print(f"[DETECTOR] exited with code {detector_code}")
                return detector_code

            threading.Event().wait(1)

    except KeyboardInterrupt:
        print("\nCtrl+C received. Shutting down...")
        return 0
    except Exception as exc:
        print(f"Failed to start backend: {exc}")
        return 1
    finally:
        if detector_proc is not None:
            terminate_process(detector_proc, "detector")
        if camera_proc is not None:
            terminate_process(camera_proc, "camera stream")


if __name__ == "__main__":
    raise SystemExit(main())
