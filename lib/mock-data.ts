export type AlertSeverity = "critical" | "warning" | "info";
export type AlertStatus = "active" | "confirmed" | "dismissed" | "escalated";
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
}

export interface Camera {
  id: string;
  name: string;
  location: string;
  zone: string;
  status: "online" | "offline" | "maintenance";
  streamUrl: string;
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

export const mockCameras: Camera[] = [
  { id: "CAM-001", name: "Main Entrance", location: "Building A - Ground Floor", zone: "Entrances", status: "online", streamUrl: "http://localhost:5000/video_feed", hasActiveAlert: true, lastAlert: new Date() },
  { id: "CAM-002", name: "Library Hall", location: "Library - 1st Floor", zone: "Academic", status: "online", streamUrl: "/streams/cam-002", hasActiveAlert: false },
  { id: "CAM-003", name: "Cafeteria", location: "Student Center", zone: "Common Areas", status: "online", streamUrl: "/streams/cam-003", hasActiveAlert: true, lastAlert: new Date(Date.now() - 300000) },
  { id: "CAM-004", name: "Parking Lot A", location: "North Campus", zone: "Parking", status: "online", streamUrl: "/streams/cam-004", hasActiveAlert: false },
  { id: "CAM-005", name: "Science Lab", location: "Building C - 2nd Floor", zone: "Academic", status: "online", streamUrl: "/streams/cam-005", hasActiveAlert: false },
  { id: "CAM-006", name: "Sports Field", location: "Athletic Complex", zone: "Sports", status: "online", streamUrl: "/streams/cam-006", hasActiveAlert: false },
  { id: "CAM-007", name: "Dormitory Entrance", location: "Residence Hall B", zone: "Residential", status: "maintenance", streamUrl: "/streams/cam-007", hasActiveAlert: false },
  { id: "CAM-008", name: "Admin Building", location: "Administration", zone: "Administrative", status: "online", streamUrl: "/streams/cam-008", hasActiveAlert: false },
  { id: "CAM-009", name: "Garden Area", location: "Central Campus", zone: "Green Areas", status: "online", streamUrl: "/streams/cam-009", hasActiveAlert: true, lastAlert: new Date(Date.now() - 600000) },
  { id: "CAM-010", name: "Lecture Hall 1", location: "Building B - Ground Floor", zone: "Academic", status: "online", streamUrl: "/streams/cam-010", hasActiveAlert: false },
  { id: "CAM-011", name: "Back Entrance", location: "Building A - South", zone: "Entrances", status: "offline", streamUrl: "/streams/cam-011", hasActiveAlert: false },
  { id: "CAM-012", name: "Medical Center", location: "Health Services", zone: "Services", status: "online", streamUrl: "/streams/cam-012", hasActiveAlert: false },
];

export const mockAlerts: Alert[] = [
  {
    id: "ALT-001",
    type: "fall_detected",
    severity: "critical",
    status: "active",
    cameraId: "CAM-001",
    cameraName: "Main Entrance",
    location: "Building A - Ground Floor",
    timestamp: new Date(),
    description: "Person detected lying motionless on ground for >30 seconds",
    confidence: 94,
  },
  {
    id: "ALT-002",
    type: "altercation",
    severity: "critical",
    status: "active",
    cameraId: "CAM-003",
    cameraName: "Cafeteria",
    location: "Student Center",
    timestamp: new Date(Date.now() - 300000),
    description: "Aggressive movement patterns detected between multiple individuals",
    confidence: 87,
  },
  {
    id: "ALT-003",
    type: "waste_dumping",
    severity: "warning",
    status: "active",
    cameraId: "CAM-009",
    cameraName: "Garden Area",
    location: "Central Campus",
    timestamp: new Date(Date.now() - 600000),
    description: "Unauthorized waste disposal detected in green zone",
    confidence: 78,
  },
  {
    id: "ALT-004",
    type: "suspicious_behavior",
    severity: "info",
    status: "active",
    cameraId: "CAM-004",
    cameraName: "Parking Lot A",
    location: "North Campus",
    timestamp: new Date(Date.now() - 900000),
    description: "Individual loitering near vehicle for extended period",
    confidence: 65,
  },
  {
    id: "ALT-005",
    type: "fire",
    severity: "critical",
    status: "confirmed",
    cameraId: "CAM-005",
    cameraName: "Science Lab",
    location: "Building C - 2nd Floor",
    timestamp: new Date(Date.now() - 3600000),
    description: "Smoke detected in laboratory area",
    confidence: 96,
  },
  {
    id: "ALT-006",
    type: "crowd_gathering",
    severity: "warning",
    status: "dismissed",
    cameraId: "CAM-006",
    cameraName: "Sports Field",
    location: "Athletic Complex",
    timestamp: new Date(Date.now() - 7200000),
    description: "Large crowd gathering detected - scheduled event confirmed",
    confidence: 89,
  },
];

export const mockZones: Zone[] = [
  { id: "ZONE-001", name: "Main Entrances", riskLevel: "medium", cameraCount: 4, incidentCount24h: 3 },
  { id: "ZONE-002", name: "Academic Buildings", riskLevel: "low", cameraCount: 8, incidentCount24h: 1 },
  { id: "ZONE-003", name: "Common Areas", riskLevel: "high", cameraCount: 6, incidentCount24h: 5 },
  { id: "ZONE-004", name: "Parking Zones", riskLevel: "medium", cameraCount: 5, incidentCount24h: 2 },
  { id: "ZONE-005", name: "Green Areas", riskLevel: "medium", cameraCount: 3, incidentCount24h: 2 },
  { id: "ZONE-006", name: "Residential", riskLevel: "low", cameraCount: 4, incidentCount24h: 0 },
];

export const mockStats: IncidentStats = {
  total24h: 13,
  critical: 3,
  warning: 6,
  resolved: 10,
  avgResponseTime: "2m 34s",
};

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

// AI Model Performance Metrics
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

export const mockAIMetrics: AIModelMetrics = {
  accuracy: 94.7,
  precision: 92.3,
  recall: 96.1,
  f1Score: 94.2,
  totalInferences: 45892,
  avgProcessingTime: "127ms",
  falsePositiveRate: 3.2,
  truePositiveRate: 96.8,
};

// Environmental Impact Data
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

export const mockEnvironmentalImpact: EnvironmentalImpact = {
  patrolsReduced: 847,
  co2SavedKg: 234.5,
  fuelSavedLiters: 89.2,
  responseTimeImprovement: 67,
  illegalDumpingPrevented: 23,
  greenZoneViolations: 45,
  waterLeaksDetected: 3,
  energySavedKwh: 156.8,
};

// Incident Management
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

export const mockIncidents: Incident[] = [
  {
    id: "INC-001",
    alertId: "ALT-001",
    type: "fall_detected",
    severity: "critical",
    status: "investigating",
    cameraId: "CAM-001",
    cameraName: "Main Entrance",
    location: "Building A - Ground Floor",
    reportedAt: new Date(),
    assignedTo: "Officer Ahmed",
    notes: ["Initial assessment in progress", "Medical team notified"],
    actions: [
      { id: "ACT-001", action: "Alert confirmed", performedBy: "System", timestamp: new Date(Date.now() - 60000) },
      { id: "ACT-002", action: "Assigned to Officer Ahmed", performedBy: "Dispatcher", timestamp: new Date(Date.now() - 30000) },
    ],
    aiConfidence: 94,
    aiSuggestedActions: ["Dispatch medical team", "Check nearby cameras", "Contact emergency services if no response in 2 minutes"],
  },
  {
    id: "INC-002",
    alertId: "ALT-002",
    type: "altercation",
    severity: "critical",
    status: "open",
    cameraId: "CAM-003",
    cameraName: "Cafeteria",
    location: "Student Center",
    reportedAt: new Date(Date.now() - 300000),
    notes: ["Multiple individuals involved"],
    actions: [
      { id: "ACT-003", action: "Alert generated", performedBy: "AI System", timestamp: new Date(Date.now() - 300000) },
    ],
    aiConfidence: 87,
    aiSuggestedActions: ["Dispatch security team", "Prepare incident report", "Review footage for identification"],
  },
  {
    id: "INC-003",
    alertId: "ALT-005",
    type: "fire",
    severity: "critical",
    status: "resolved",
    cameraId: "CAM-005",
    cameraName: "Science Lab",
    location: "Building C - 2nd Floor",
    reportedAt: new Date(Date.now() - 3600000),
    assignedTo: "Officer Fatima",
    resolvedAt: new Date(Date.now() - 3000000),
    responseTime: "3m 12s",
    notes: ["False alarm - controlled experiment", "Lab supervisor confirmed"],
    actions: [
      { id: "ACT-004", action: "Alert generated", performedBy: "AI System", timestamp: new Date(Date.now() - 3600000) },
      { id: "ACT-005", action: "Fire department notified", performedBy: "System", timestamp: new Date(Date.now() - 3540000) },
      { id: "ACT-006", action: "On-site verification", performedBy: "Officer Fatima", timestamp: new Date(Date.now() - 3300000) },
      { id: "ACT-007", action: "Marked as false alarm", performedBy: "Officer Fatima", timestamp: new Date(Date.now() - 3000000) },
    ],
    aiConfidence: 96,
    aiSuggestedActions: [],
  },
  {
    id: "INC-004",
    alertId: "ALT-003",
    type: "waste_dumping",
    severity: "warning",
    status: "open",
    cameraId: "CAM-009",
    cameraName: "Garden Area",
    location: "Central Campus",
    reportedAt: new Date(Date.now() - 600000),
    notes: [],
    actions: [
      { id: "ACT-008", action: "Alert generated", performedBy: "AI System", timestamp: new Date(Date.now() - 600000) },
    ],
    aiConfidence: 78,
    aiSuggestedActions: ["Review footage", "Document violation", "Notify facilities management", "Schedule cleanup if confirmed"],
  },
];

// Notification Settings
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

export const mockNotificationSettings: NotificationSettings = {
  emailEnabled: true,
  smsEnabled: true,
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

// AI Detection Settings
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

export const mockAISettings: AIDetectionSettings = {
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
  confidenceThreshold: 65,
  processingMode: "balanced",
};

// Historical Analytics Data
export interface AnalyticsData {
  hourlyIncidents: { hour: string; incidents: number; alerts: number }[];
  weeklyTrends: { day: string; critical: number; warning: number; info: number }[];
  incidentsByType: { type: string; count: number; percentage: number }[];
  responseTimeHistory: { date: string; avgTime: number }[];
  cameraEfficiency: { camera: string; detections: number; falsePositives: number }[];
}

export const mockAnalyticsData: AnalyticsData = {
  hourlyIncidents: [
    { hour: "00:00", incidents: 2, alerts: 3 },
    { hour: "02:00", incidents: 1, alerts: 1 },
    { hour: "04:00", incidents: 0, alerts: 1 },
    { hour: "06:00", incidents: 3, alerts: 5 },
    { hour: "08:00", incidents: 8, alerts: 12 },
    { hour: "10:00", incidents: 6, alerts: 9 },
    { hour: "12:00", incidents: 11, alerts: 15 },
    { hour: "14:00", incidents: 9, alerts: 13 },
    { hour: "16:00", incidents: 7, alerts: 10 },
    { hour: "18:00", incidents: 5, alerts: 8 },
    { hour: "20:00", incidents: 4, alerts: 6 },
    { hour: "22:00", incidents: 3, alerts: 4 },
  ],
  weeklyTrends: [
    { day: "Mon", critical: 2, warning: 5, info: 8 },
    { day: "Tue", critical: 1, warning: 7, info: 12 },
    { day: "Wed", critical: 3, warning: 4, info: 9 },
    { day: "Thu", critical: 2, warning: 6, info: 11 },
    { day: "Fri", critical: 4, warning: 8, info: 15 },
    { day: "Sat", critical: 1, warning: 3, info: 5 },
    { day: "Sun", critical: 0, warning: 2, info: 4 },
  ],
  incidentsByType: [
    { type: "Fall Detected", count: 12, percentage: 18 },
    { type: "Altercation", count: 8, percentage: 12 },
    { type: "Suspicious Behavior", count: 22, percentage: 33 },
    { type: "Crowd Gathering", count: 15, percentage: 22 },
    { type: "Waste Dumping", count: 6, percentage: 9 },
    { type: "Other", count: 4, percentage: 6 },
  ],
  responseTimeHistory: [
    { date: "Mar 10", avgTime: 3.2 },
    { date: "Mar 11", avgTime: 2.8 },
    { date: "Mar 12", avgTime: 2.5 },
    { date: "Mar 13", avgTime: 2.9 },
    { date: "Mar 14", avgTime: 2.3 },
    { date: "Mar 15", avgTime: 2.1 },
    { date: "Mar 16", avgTime: 2.4 },
  ],
  cameraEfficiency: [
    { camera: "Main Entrance", detections: 145, falsePositives: 8 },
    { camera: "Cafeteria", detections: 203, falsePositives: 12 },
    { camera: "Library Hall", detections: 87, falsePositives: 3 },
    { camera: "Parking Lot A", detections: 156, falsePositives: 15 },
    { camera: "Garden Area", detections: 92, falsePositives: 7 },
  ],
};

// Staff Members
export interface StaffMember {
  id: string;
  name: string;
  role: string;
  status: "on-duty" | "off-duty" | "break";
  assignedZone?: string;
  phone: string;
  avatar?: string;
}

export const mockStaff: StaffMember[] = [
  { id: "STAFF-001", name: "Officer Ahmed Hassan", role: "Security Officer", status: "on-duty", assignedZone: "Main Entrances", phone: "+212 6XX XXX XXX" },
  { id: "STAFF-002", name: "Officer Fatima Bennani", role: "Security Officer", status: "on-duty", assignedZone: "Academic Buildings", phone: "+212 6XX XXX XXX" },
  { id: "STAFF-003", name: "Officer Youssef Alami", role: "Patrol Officer", status: "on-duty", assignedZone: "Parking Zones", phone: "+212 6XX XXX XXX" },
  { id: "STAFF-004", name: "Supervisor Karim Idrissi", role: "Security Supervisor", status: "on-duty", phone: "+212 6XX XXX XXX" },
  { id: "STAFF-005", name: "Officer Amina Chraibi", role: "Security Officer", status: "break", assignedZone: "Common Areas", phone: "+212 6XX XXX XXX" },
];
