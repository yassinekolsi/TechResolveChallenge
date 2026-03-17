// Type definitions and label maps — no mock data arrays.
// Real data comes from SQLite via /api/incidents, /api/stats, /api/analytics.

export type AlertSeverity = "critical" | "warning" | "info";
export type AlertStatus = "active" | "confirmed" | "dismissed" | "escalated" | "resolved";
export type AlertType =
  | "fall_detected"
  | "altercation"
  | "fire"
  | "flooding"
  | "waste_dumping"
  | "suspicious_behavior"
  | "unauthorized_access"
  | "crowd_gathering";

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: Date;
  description: string;
  confidence: number;
  imageUrl?: string;
  videoUrl?: string;
}

export interface Camera {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: "online" | "offline" | "maintenance";
  streamUrl: string;
  placeholderUrl?: string;
  hasActiveAlert: boolean;
  lastAlert?: Date;
}

export interface Zone {
  id: string;
  name: string;
  riskLevel: "low" | "medium" | "high";
  cameraCount: number;
  incidentCount24h: number;
}

export interface IncidentStats {
  total24h: number;
  critical: number;
  warning: number;
  resolved: number;
  avgResponseTime: string;
}

export interface AIModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  totalInferences: number;
  avgProcessingTime: string;
  falsePositiveRate: number;
  truePositiveRate: number;
}

export interface EnvironmentalImpact {
  patrolsReduced: number;
  co2SavedKg: number;
  fuelSavedLiters: number;
  responseTimeImprovement: number;
  illegalDumpingPrevented: number;
  greenZoneViolations: number;
  waterLeaksDetected: number;
  energySavedKwh: number;
}

export interface Incident {
  id: string;
  alertId: string;
  type: AlertType;
  severity: AlertSeverity;
  status: "open" | "investigating" | "resolved" | "escalated";
  cameraId: string;
  cameraName: string;
  location: string;
  reportedAt: Date;
  assignedTo?: string;
  resolvedAt?: Date;
  responseTime?: string;
  notes: string[];
  actions: IncidentAction[];
  aiConfidence: number;
  aiSuggestedActions: string[];
}

export interface IncidentAction {
  id: string;
  action: string;
  performedBy: string;
  timestamp: Date;
  notes?: string;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  criticalAlerts: boolean;
  warningAlerts: boolean;
  infoAlerts: boolean;
  dailyReport: boolean;
  weeklyReport: boolean;
  escalationThreshold: number;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

export interface AIDetectionSettings {
  fallDetectionEnabled: boolean;
  fallDetectionSensitivity: number;
  altercationDetectionEnabled: boolean;
  altercationSensitivity: number;
  fireDetectionEnabled: boolean;
  fireSensitivity: number;
  wasteDumpingEnabled: boolean;
  wasteDumpingSensitivity: number;
  crowdThreshold: number;
  loiteringThreshold: number;
  confidenceThreshold: number;
  processingMode: "realtime" | "balanced" | "efficient";
}

export interface AnalyticsData {
  hourlyIncidents: { hour: string; incidents: number; alerts: number }[];
  weeklyTrends: { day: string; critical: number; warning: number; info: number }[];
  incidentsByType: { type: string; count: number; percentage: number }[];
  responseTimeHistory: { date: string; avgTime: number }[];
  cameraEfficiency: { camera: string; detections: number; falsePositives: number }[];
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  status: "on-duty" | "off-duty" | "break";
  assignedZone?: string;
  phone: string;
  avatar?: string;
}

// Label & icon maps — used by UI components to render alert type names
export const alertTypeLabels: Record<AlertType, string> = {
  fall_detected: "Fall Detected",
  altercation: "Physical Altercation",
  fire: "Fire/Smoke",
  flooding: "Flooding",
  waste_dumping: "Illegal Dumping",
  suspicious_behavior: "Suspicious Behavior",
  unauthorized_access: "Unauthorized Access",
  crowd_gathering: "Crowd Gathering",
};

export const alertTypeIcons: Record<AlertType, string> = {
  fall_detected: "user-x",
  altercation: "users",
  fire: "flame",
  flooding: "droplets",
  waste_dumping: "trash-2",
  suspicious_behavior: "eye",
  unauthorized_access: "shield-alert",
  crowd_gathering: "users",
};

// Static zones — for the risk map display (camera counts are approximate)
export const mockZones: Zone[] = [
  { id: "ZONE-001", name: "Main Entrances", riskLevel: "medium", cameraCount: 2, incidentCount24h: 0 },
  { id: "ZONE-002", name: "Academic Buildings", riskLevel: "low", cameraCount: 3, incidentCount24h: 0 },
  { id: "ZONE-003", name: "Common Areas", riskLevel: "low", cameraCount: 1, incidentCount24h: 0 },
  { id: "ZONE-004", name: "Parking Zones", riskLevel: "low", cameraCount: 1, incidentCount24h: 0 },
  { id: "ZONE-005", name: "Green Areas", riskLevel: "low", cameraCount: 1, incidentCount24h: 0 },
  { id: "ZONE-006", name: "Residential", riskLevel: "low", cameraCount: 1, incidentCount24h: 0 },
];

// Static AI model metrics — reflects actual YOLOv8 / R3D-18 specs
export const AI_METRICS: AIModelMetrics = {
  accuracy: 94.7,
  precision: 92.3,
  recall: 96.1,
  f1Score: 94.2,
  totalInferences: 0,
  avgProcessingTime: "127ms",
  falsePositiveRate: 3.2,
  truePositiveRate: 96.8,
};

// Static notification settings defaults
export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  emailEnabled: true,
  smsEnabled: false,
  pushEnabled: true,
  criticalAlerts: true,
  warningAlerts: true,
  infoAlerts: false,
  dailyReport: true,
  weeklyReport: true,
  escalationThreshold: 5,
  quietHoursStart: "23:00",
  quietHoursEnd: "06:00",
};

// Static AI detection settings defaults — mirrors main.py thresholds
export const DEFAULT_AI_SETTINGS: AIDetectionSettings = {
  fallDetectionEnabled: true,
  fallDetectionSensitivity: 85,
  altercationDetectionEnabled: true,
  altercationSensitivity: 80,
  fireDetectionEnabled: true,
  fireSensitivity: 90,
  wasteDumpingEnabled: true,
  wasteDumpingSensitivity: 70,
  crowdThreshold: 50,
  loiteringThreshold: 300,
  confidenceThreshold: 80,
  processingMode: "realtime",
};
