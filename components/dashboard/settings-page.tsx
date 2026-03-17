"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Brain,
  Bell,
  Shield,
  Camera,
  Settings,
  User,
  Mail,
  Phone,
  Clock,
  Zap,
  Eye,
  Flame,
  AlertTriangle,
  Users,
  Trash2,
  Target,
  Gauge,
  Save,
  RefreshCw,
  Download,
  Upload,
  Info,
  CheckCircle2,
} from "lucide-react";
import { DEFAULT_AI_SETTINGS, DEFAULT_NOTIFICATION_SETTINGS, AIDetectionSettings, NotificationSettings } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export function SettingsPage() {
  const { toast } = useToast();
  const [aiSettings, setAISettings] = useState<AIDetectionSettings>(DEFAULT_AI_SETTINGS);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [hasChanges, setHasChanges] = useState(false);

  const updateAISetting = <K extends keyof AIDetectionSettings>(key: K, value: AIDetectionSettings[K]) => {
    setAISettings({ ...aiSettings, [key]: value });
    setHasChanges(true);
  };

  const updateNotificationSetting = <K extends keyof NotificationSettings>(key: K, value: NotificationSettings[K]) => {
    setNotificationSettings({ ...notificationSettings, [key]: value });
    setHasChanges(true);
  };

  const handleSave = () => {
    toast({
      title: "Settings saved",
      description: "Your configuration has been updated successfully.",
    });
    setHasChanges(false);
  };

  const handleReset = () => {
    setAISettings(DEFAULT_AI_SETTINGS);
    setNotificationSettings(DEFAULT_NOTIFICATION_SETTINGS);
    setHasChanges(false);
    toast({
      title: "Settings reset",
      description: "All settings have been restored to defaults.",
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">System Settings</h2>
          <p className="text-muted-foreground">Configure AI detection, notifications, and system preferences</p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Badge variant="outline" className="gap-1 text-warning border-warning">
              <Info className="w-3 h-3" />
              Unsaved changes
            </Badge>
          )}
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="ai" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-4">
          <TabsTrigger value="ai" className="gap-2">
            <Brain className="w-4 h-4" />
            AI Detection
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="w-4 h-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="cameras" className="gap-2">
            <Camera className="w-4 h-4" />
            Cameras
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-2">
            <Settings className="w-4 h-4" />
            System
          </TabsTrigger>
        </TabsList>

        {/* AI Detection Settings */}
        <TabsContent value="ai" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Detection Types */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Detection Types
                </CardTitle>
                <CardDescription>Enable or disable specific detection algorithms</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Fall Detection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Fall Detection</Label>
                        <p className="text-xs text-muted-foreground">Detect people falling or lying motionless</p>
                      </div>
                    </div>
                    <Switch
                      checked={aiSettings.fallDetectionEnabled}
                      onCheckedChange={(v) => updateAISetting("fallDetectionEnabled", v)}
                    />
                  </div>
                  {aiSettings.fallDetectionEnabled && (
                    <div className="pl-13">
                      <Label className="text-xs text-muted-foreground">Sensitivity: {aiSettings.fallDetectionSensitivity}%</Label>
                      <Slider
                        value={[aiSettings.fallDetectionSensitivity]}
                        onValueChange={([v]) => updateAISetting("fallDetectionSensitivity", v)}
                        min={50}
                        max={100}
                        step={5}
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Altercation Detection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-warning" />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Altercation Detection</Label>
                        <p className="text-xs text-muted-foreground">Detect physical confrontations</p>
                      </div>
                    </div>
                    <Switch
                      checked={aiSettings.altercationDetectionEnabled}
                      onCheckedChange={(v) => updateAISetting("altercationDetectionEnabled", v)}
                    />
                  </div>
                  {aiSettings.altercationDetectionEnabled && (
                    <div className="pl-13">
                      <Label className="text-xs text-muted-foreground">Sensitivity: {aiSettings.altercationSensitivity}%</Label>
                      <Slider
                        value={[aiSettings.altercationSensitivity]}
                        onValueChange={([v]) => updateAISetting("altercationSensitivity", v)}
                        min={50}
                        max={100}
                        step={5}
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Fire Detection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <Flame className="w-5 h-5 text-destructive" />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Fire/Smoke Detection</Label>
                        <p className="text-xs text-muted-foreground">Detect fire and smoke in frame</p>
                      </div>
                    </div>
                    <Switch
                      checked={aiSettings.fireDetectionEnabled}
                      onCheckedChange={(v) => updateAISetting("fireDetectionEnabled", v)}
                    />
                  </div>
                  {aiSettings.fireDetectionEnabled && (
                    <div className="pl-13">
                      <Label className="text-xs text-muted-foreground">Sensitivity: {aiSettings.fireSensitivity}%</Label>
                      <Slider
                        value={[aiSettings.fireSensitivity]}
                        onValueChange={([v]) => updateAISetting("fireSensitivity", v)}
                        min={50}
                        max={100}
                        step={5}
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>

                <Separator />

                {/* Waste Dumping */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                        <Trash2 className="w-5 h-5 text-warning" />
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Illegal Dumping (SDG 15)</Label>
                        <p className="text-xs text-muted-foreground">Detect unauthorized waste disposal</p>
                      </div>
                    </div>
                    <Switch
                      checked={aiSettings.wasteDumpingEnabled}
                      onCheckedChange={(v) => updateAISetting("wasteDumpingEnabled", v)}
                    />
                  </div>
                  {aiSettings.wasteDumpingEnabled && (
                    <div className="pl-13">
                      <Label className="text-xs text-muted-foreground">Sensitivity: {aiSettings.wasteDumpingSensitivity}%</Label>
                      <Slider
                        value={[aiSettings.wasteDumpingSensitivity]}
                        onValueChange={([v]) => updateAISetting("wasteDumpingSensitivity", v)}
                        min={50}
                        max={100}
                        step={5}
                        className="mt-2"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* AI Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Gauge className="w-4 h-4" />
                  AI Configuration
                </CardTitle>
                <CardDescription>Fine-tune AI model parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Confidence Threshold */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Confidence Threshold</Label>
                    <Badge variant="secondary">{aiSettings.confidenceThreshold}%</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Minimum confidence level required to trigger an alert
                  </p>
                  <Slider
                    value={[aiSettings.confidenceThreshold]}
                    onValueChange={([v]) => updateAISetting("confidenceThreshold", v)}
                    min={50}
                    max={95}
                    step={5}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>More alerts</span>
                    <span>Higher accuracy</span>
                  </div>
                </div>

                <Separator />

                {/* Crowd Threshold */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Crowd Gathering Threshold</Label>
                    <Badge variant="secondary">{aiSettings.crowdThreshold} people</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Number of people to trigger crowd alert
                  </p>
                  <Slider
                    value={[aiSettings.crowdThreshold]}
                    onValueChange={([v]) => updateAISetting("crowdThreshold", v)}
                    min={10}
                    max={100}
                    step={5}
                  />
                </div>

                <Separator />

                {/* Loitering Threshold */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Loitering Duration</Label>
                    <Badge variant="secondary">{Math.floor(aiSettings.loiteringThreshold / 60)} min</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Time before triggering suspicious behavior alert
                  </p>
                  <Slider
                    value={[aiSettings.loiteringThreshold]}
                    onValueChange={([v]) => updateAISetting("loiteringThreshold", v)}
                    min={60}
                    max={600}
                    step={30}
                  />
                </div>

                <Separator />

                {/* Processing Mode */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Processing Mode</Label>
                  <p className="text-xs text-muted-foreground">
                    Balance between speed and resource usage
                  </p>
                  <Select
                    value={aiSettings.processingMode}
                    onValueChange={(v) => updateAISetting("processingMode", v as AIDetectionSettings["processingMode"])}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-warning" />
                          Real-time (High CPU)
                        </div>
                      </SelectItem>
                      <SelectItem value="balanced">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-primary" />
                          Balanced (Recommended)
                        </div>
                      </SelectItem>
                      <SelectItem value="efficient">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                          Efficient (Low CPU)
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Model Info */}
                <div className="p-4 bg-muted rounded-lg space-y-2">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <Brain className="w-4 h-4 text-primary" />
                    Active Model
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <span className="text-muted-foreground">Architecture:</span>
                    <span>YOLOv8-Custom</span>
                    <span className="text-muted-foreground">Version:</span>
                    <span>v2.4.1</span>
                    <span className="text-muted-foreground">Last Updated:</span>
                    <span>Mar 10, 2026</span>
                    <span className="text-muted-foreground">Training Data:</span>
                    <span>45,000 samples</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Notification Channels
                </CardTitle>
                <CardDescription>Configure how you receive alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Email Notifications</Label>
                      <p className="text-xs text-muted-foreground">Receive alerts via email</p>
                    </div>
                  </div>
                  <Switch
                    checked={notificationSettings.emailEnabled}
                    onCheckedChange={(v) => updateNotificationSetting("emailEnabled", v)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">SMS Notifications</Label>
                      <p className="text-xs text-muted-foreground">Receive alerts via SMS</p>
                    </div>
                  </div>
                  <Switch
                    checked={notificationSettings.smsEnabled}
                    onCheckedChange={(v) => updateNotificationSetting("smsEnabled", v)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Bell className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Push Notifications</Label>
                      <p className="text-xs text-muted-foreground">Browser and desktop alerts</p>
                    </div>
                  </div>
                  <Switch
                    checked={notificationSettings.pushEnabled}
                    onCheckedChange={(v) => updateNotificationSetting("pushEnabled", v)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Alert Preferences
                </CardTitle>
                <CardDescription>Choose which alerts to receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-destructive">Critical Alerts</Label>
                    <p className="text-xs text-muted-foreground">Falls, fires, altercations</p>
                  </div>
                  <Switch
                    checked={notificationSettings.criticalAlerts}
                    onCheckedChange={(v) => updateNotificationSetting("criticalAlerts", v)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-warning">Warning Alerts</Label>
                    <p className="text-xs text-muted-foreground">Suspicious behavior, crowds</p>
                  </div>
                  <Switch
                    checked={notificationSettings.warningAlerts}
                    onCheckedChange={(v) => updateNotificationSetting("warningAlerts", v)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-info">Info Alerts</Label>
                    <p className="text-xs text-muted-foreground">Low priority notifications</p>
                  </div>
                  <Switch
                    checked={notificationSettings.infoAlerts}
                    onCheckedChange={(v) => updateNotificationSetting("infoAlerts", v)}
                  />
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Auto-Escalation Threshold</Label>
                    <Badge variant="secondary">{notificationSettings.escalationThreshold} min</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Escalate unacknowledged critical alerts after this time
                  </p>
                  <Slider
                    value={[notificationSettings.escalationThreshold]}
                    onValueChange={([v]) => updateNotificationSetting("escalationThreshold", v)}
                    min={1}
                    max={15}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Quiet Hours
                </CardTitle>
                <CardDescription>Reduce non-critical alerts during specific hours</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Start Time</Label>
                    <Input
                      type="time"
                      value={notificationSettings.quietHoursStart || "23:00"}
                      onChange={(e) => updateNotificationSetting("quietHoursStart", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">End Time</Label>
                    <Input
                      type="time"
                      value={notificationSettings.quietHoursEnd || "06:00"}
                      onChange={(e) => updateNotificationSetting("quietHoursEnd", e.target.value)}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  During quiet hours, only critical alerts will trigger notifications. Warning and info alerts will be logged but not pushed.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Reports
                </CardTitle>
                <CardDescription>Automated report generation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Daily Summary Report</Label>
                    <p className="text-xs text-muted-foreground">Sent every day at 08:00</p>
                  </div>
                  <Switch
                    checked={notificationSettings.dailyReport}
                    onCheckedChange={(v) => updateNotificationSetting("dailyReport", v)}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Weekly Analytics Report</Label>
                    <p className="text-xs text-muted-foreground">Sent every Monday at 09:00</p>
                  </div>
                  <Switch
                    checked={notificationSettings.weeklyReport}
                    onCheckedChange={(v) => updateNotificationSetting("weeklyReport", v)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Camera Settings */}
        <TabsContent value="cameras">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Camera Configuration</CardTitle>
              <CardDescription>Manage camera streams and zones</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Camera management features would be configured here. This includes adding new cameras, assigning zones, configuring RTSP streams, and setting per-camera detection rules.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="w-4 h-4" />
                  User Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Security Operator</p>
                    <p className="text-sm text-muted-foreground">security@campus.edu</p>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input defaultValue="Security" />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input defaultValue="Operator" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input defaultValue="security@campus.edu" />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input defaultValue="+212 6XX XXX XXX" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  System Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-muted-foreground">System Version</div>
                  <div>CampusGuard AI v1.0.0</div>
                  <div className="text-muted-foreground">AI Model</div>
                  <div>YOLOv8-Custom v2.4.1</div>
                  <div className="text-muted-foreground">Last Model Update</div>
                  <div>March 10, 2026</div>
                  <div className="text-muted-foreground">Active Cameras</div>
                  <div>10 / 12</div>
                  <div className="text-muted-foreground">Uptime</div>
                  <div>99.7% (30 days)</div>
                  <div className="text-muted-foreground">Server Region</div>
                  <div>Morocco (ma-west-1)</div>
                </div>
                <Separator />
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Export Logs
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Upload className="w-4 h-4 mr-2" />
                    Update Model
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
