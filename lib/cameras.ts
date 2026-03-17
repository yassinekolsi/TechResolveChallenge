export interface CameraConfig {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: "online" | "offline" | "maintenance";
  streamUrl: string;
  placeholderUrl?: string;
}

// Static camera registry — add / edit entries as new cameras are connected.
// CAM-001 is the live webcam fed through the Python backend (port 5001).
// All others are offline stubs shown in the UI.
export const CAMERAS: CameraConfig[] = [
  {
    id: "CAM-001",
    name: "Main Entrance",
    location: "Building A - Ground Floor",
    zone: "Entrances",
    status: "online",
    streamUrl: "http://127.0.0.1:5001/processed_feed",
  },
  {
    id: "CAM-002",
    name: "Garden Area",
    location: "Central Campus - Green Zone",
    zone: "Green Areas",
    status: "offline",
    streamUrl: "",
    placeholderUrl: "/cam-garden.jpg",
  },
  {
    id: "CAM-003",
    name: "Parking Lot A",
    location: "North Campus",
    zone: "Parking",
    status: "offline",
    streamUrl: "",
    placeholderUrl: "/cam-parking.jpg",
  },
  {
    id: "CAM-004",
    name: "Cafeteria",
    location: "Student Center",
    zone: "Common Areas",
    status: "offline",
    streamUrl: "",
    placeholderUrl: "/cam-cafeteria.jpg",
  },
];

// Lookup helpers
export function getCameraById(id: string): CameraConfig | undefined {
  return CAMERAS.find((c) => c.id === id);
}

export function getCameraByLabel(label: string): CameraConfig | undefined {
  const lower = label.toLowerCase();
  return CAMERAS.find(
    (c) =>
      c.name.toLowerCase() === lower ||
      c.location.toLowerCase() === lower ||
      c.id.toLowerCase() === lower
  );
}
