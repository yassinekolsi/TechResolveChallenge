"""
db_client.py — Agent C: Database Writer & Spam Preventer
=========================================================
Connects Python → Supabase via the supabase-py client.
Provides `insert_incident()` with a per-device+type cooldown throttler
to prevent the AI from flooding the database with duplicate alerts.

Usage (by Agent F's AI loop):
    from db_client import insert_incident

    insert_incident(
        device_id="some-uuid",
        incident_type="ENVIRONMENTAL",
        severity="CRITICAL",
        description="Fire detected in green zone",
        image_path="/tmp/snapshot_fire_001.jpg",        # optional local path
        estimated_impact="Prevented 100sqm ecosystem damage"  # optional
    )

Setup:
    pip install supabase python-dotenv

Environment variables required (in .env):
    SUPABASE_URL=https://your-project.supabase.co
    SUPABASE_SERVICE_KEY=eyJ...  (service_role key, NOT anon key)
"""

import os
import time
import logging
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from supabase import create_client, Client

# ── Load .env from project root ──────────────────────────────────────
load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

SUPABASE_URL: str = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY: str = os.environ.get("SUPABASE_SERVICE_KEY", "")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise EnvironmentError(
        "Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env — "
        "grab them from Supabase Dashboard > Project Settings > API."
    )

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ── Logging ──────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [DB_CLIENT] %(levelname)s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("db_client")

# ── Throttler ────────────────────────────────────────────────────────
# Key = "{device_id}::{incident_type}" → Value = last insert timestamp
_last_alert_time: dict[str, float] = {}

# Cooldown in seconds (2 minutes).
# The AI might detect fire on Camera 1 every frame — we only write once
# per cooldown window.
COOLDOWN_SECONDS: int = 120
INCIDENTS_TABLE: str = os.environ.get("SUPABASE_INCIDENTS_TABLE", "Incident")
DEVICE_TABLE: str = os.environ.get("SUPABASE_DEVICE_TABLE", "Device")
LOCATION_TABLE: str = os.environ.get("SUPABASE_LOCATION_TABLE", "Location")
SNAPSHOT_BUCKET: str = os.environ.get("SUPABASE_SNAPSHOT_BUCKET", "incident-snapshots")
_storage_upload_disabled: bool = False


def _table_name_fallback(name: str) -> str:
    """Switch between lowercase and Prisma-style PascalCase table names."""
    if not name:
        return name
    return name[0].upper() + name[1:] if name[0].islower() else name.lower()


def _is_throttled(device_id: str, incident_type: str) -> bool:
    """Check if this device+type combo is still in cooldown."""
    key = f"{device_id}::{incident_type}"
    last_time = _last_alert_time.get(key)
    if last_time is None:
        return False
    elapsed = time.time() - last_time
    if elapsed < COOLDOWN_SECONDS:
        log.info(
            "THROTTLED: %s | %s — %ds remaining in cooldown",
            device_id[:8],
            incident_type,
            int(COOLDOWN_SECONDS - elapsed),
        )
        return True
    return False


def _record_alert_time(device_id: str, incident_type: str) -> None:
    """Stamp this device+type combo to start the cooldown."""
    key = f"{device_id}::{incident_type}"
    _last_alert_time[key] = time.time()


# ── Public API ───────────────────────────────────────────────────────
def insert_incident(
    device_id: str,
    incident_type: str,
    severity: str,
    description: str,
    image_path: Optional[str] = None,
    estimated_impact: Optional[str] = None,
) -> Optional[dict]:
    """
    Insert an incident row into Supabase.

    Args:
        device_id:        UUID of the device that detected the event.
        incident_type:    "SAFETY" or "ENVIRONMENTAL"
        severity:         "CRITICAL" or "WARNING"
        description:      Human-readable description of what was detected.
        image_path:       Optional local file path to a snapshot image.
                          If provided, it will be uploaded to Supabase Storage
                          bucket "incident-snapshots" and the public URL stored.
        estimated_impact: Optional impact estimate string.

    Returns:
        The inserted row as a dict, or None if throttled / errored.
    """

    # ── 1. Throttle check ────────────────────────────────────────────
    if _is_throttled(device_id, incident_type):
        return None

    # ── 2. Optional image upload ─────────────────────────────────────
    global _storage_upload_disabled
    image_url: Optional[str] = None
    if image_path and os.path.isfile(image_path) and not _storage_upload_disabled:
        try:
            file_name = f"{device_id}_{int(time.time())}_{Path(image_path).name}"
            with open(image_path, "rb") as f:
                supabase.storage.from_(SNAPSHOT_BUCKET).upload(
                    path=file_name,
                    file=f,
                    file_options={"content-type": "image/jpeg"},
                )
            image_url = supabase.storage.from_(SNAPSHOT_BUCKET).get_public_url(file_name)
            log.info("Uploaded snapshot → %s", image_url[:80])
        except Exception as e:
            message = str(e)
            if "Bucket not found" in message:
                _storage_upload_disabled = True
                log.warning(
                    "Image bucket '%s' not found; disabling further uploads and continuing without images.",
                    SNAPSHOT_BUCKET,
                )
            else:
                log.warning("Image upload failed (continuing without image): %s", e)

    # ── 3. Insert row ────────────────────────────────────────────────
    row = {
        "device_id": device_id,
        "type": incident_type,
        "severity": severity,
        "description": description,
        "status": "UNACKNOWLEDGED",
    }
    if image_url:
        row["image_url"] = image_url
    if estimated_impact:
        row["estimated_impact"] = estimated_impact

    try:
        result = supabase.table(INCIDENTS_TABLE).insert(row).execute()
    except Exception as e:
        message = str(e)
        fallback_table = _table_name_fallback(INCIDENTS_TABLE)
        if "schema cache" in message and fallback_table != INCIDENTS_TABLE:
            try:
                log.warning(
                    "Insert failed on table '%s'; retrying with '%s'",
                    INCIDENTS_TABLE,
                    fallback_table,
                )
                result = supabase.table(fallback_table).insert(row).execute()
            except Exception as retry_error:
                log.error("❌ INSERT FAILED: %s", retry_error)
                _record_alert_time(device_id, incident_type)
                return None
        else:
            log.error("❌ INSERT FAILED: %s", e)
            _record_alert_time(device_id, incident_type)
            return None

    inserted = result.data[0] if result.data else row
    log.info(
        "✅ INSERTED incident: [%s] %s on device %s",
        severity,
        incident_type,
        device_id[:8],
    )

    # ── 4. Start cooldown ────────────────────────────────────────
    _record_alert_time(device_id, incident_type)

    return inserted


# ── Utility: seed a device + location (for initial setup) ────────────
def seed_device(
    location_name: str,
    zone_type: str,
    ip_address: str,
) -> Optional[str]:
    """
    Create a Location and Device pair. Returns the device UUID.
    Use this once during setup to register your cameras.
    """
    try:
        loc_result = (
            supabase.table(LOCATION_TABLE)
            .insert({"name": location_name, "zone_type": zone_type})
            .execute()
        )
        location_id = loc_result.data[0]["id"]

        dev_result = (
            supabase.table(DEVICE_TABLE)
            .insert({
                "location_id": location_id,
                "ip_address": ip_address,
                "is_active": True,
            })
            .execute()
        )
        device_id = dev_result.data[0]["id"]
        log.info(
            "🎥 Seeded device %s at '%s' (%s)",
            device_id[:8],
            location_name,
            ip_address,
        )
        return device_id

    except Exception as e:
        log.error("Seed failed: %s", e)
        return None


# ── Quick self-test ──────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("db_client.py — Self Test")
    print("=" * 60)
    print(f"Supabase URL : {SUPABASE_URL[:40]}...")
    print(f"Cooldown     : {COOLDOWN_SECONDS}s")
    print()

    # Test 1: Seed a dummy device
    print("[Test 1] Seeding a test device...")
    dev_id = seed_device(
        location_name="Test Lab",
        zone_type="INDOOR",
        ip_address="http://127.0.0.1:5000/video_feed",
    )
    if dev_id:
        print(f"  → Device ID: {dev_id}")

        # Test 2: Insert an incident
        print("[Test 2] Inserting a test incident...")
        row = insert_incident(
            device_id=dev_id,
            incident_type="ENVIRONMENTAL",
            severity="WARNING",
            description="Self-test: smoke detected in test lab",
        )
        print(f"  → Inserted: {row is not None}")

        # Test 3: Throttle should block the same combo
        print("[Test 3] Attempting duplicate (should be throttled)...")
        row2 = insert_incident(
            device_id=dev_id,
            incident_type="ENVIRONMENTAL",
            severity="WARNING",
            description="Self-test: duplicate smoke alert",
        )
        print(f"  → Throttled: {row2 is None}")
    else:
        print("  → Seed failed — check your .env credentials")

    print()
    print("Done. Check Supabase dashboard for the test rows.")
