import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Settings, Activity, AlertCircle, CheckCircle } from "lucide-react";
import { useState } from "react";

interface SystemStatus {
  component: string;
  status: "operational" | "warning" | "error";
  message: string;
  lastUpdate: string;
}

interface SystemControlProps {
  systemStatus?: SystemStatus[];
  onModeChange: (mode: string) => void;
  currentMode: string;
}

// Mock data for demonstration
const mockSystemStatus: SystemStatus[] = [
  {
    component: "Pump Controller",
    status: "operational",
    message: "Operating normally",
    lastUpdate: "2024-01-15T10:30:00Z",
  },
  {
    component: "Pressure Sensors",
    status: "operational",
    message: "All sensors responsive",
    lastUpdate: "2024-01-15T10:29:45Z",
  },
  {
    component: "Flow Meters",
    status: "warning",
    message: "Calibration due soon",
    lastUpdate: "2024-01-15T10:28:12Z",
  },
  {
    component: "Temperature Control",
    status: "operational",
    message: "37°C maintained",
    lastUpdate: "2024-01-15T10:30:15Z",
  },
];

export function SystemControl({
  systemStatus = mockSystemStatus,
  onModeChange,
  currentMode = "auto",
}: SystemControlProps) {
  const [selectedMode, setSelectedMode] = useState(currentMode);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "operational":
        return (
          <Badge variant="default" className="bg-green-500">
            Operational
          </Badge>
        );
      case "warning":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Warning
          </Badge>
        );
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const handleModeChange = (mode: string) => {
    setSelectedMode(mode);
    onModeChange(mode);
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          System Control
        </CardTitle>
        <CardDescription>Monitor and control system operations</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="status">Status</TabsTrigger>
            <TabsTrigger value="controls">Controls</TabsTrigger>
          </TabsList>

          <TabsContent value="status" className="space-y-4">
            <div className="space-y-3">
              {systemStatus.map((item) => (
                <div
                  key={item.component}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(item.status)}
                    <div>
                      <h4 className="font-medium">{item.component}</h4>
                      <p className="text-sm text-gray-600">{item.message}</p>
                      <p className="text-xs text-gray-400">
                        Last update: {formatTimestamp(item.lastUpdate)}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(item.status)}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="controls" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Operation Mode</label>
                <Select value={selectedMode} onValueChange={handleModeChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Automatic</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="calibration">Calibration</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900">
                  Current Mode: {selectedMode}
                </h4>
                <p className="text-sm text-blue-700 mt-1">
                  {selectedMode === "auto" &&
                    "System is running automatically with preset parameters."}
                  {selectedMode === "manual" &&
                    "Manual control mode - adjust parameters as needed."}
                  {selectedMode === "calibration" &&
                    "Calibration mode - sensors being calibrated."}
                  {selectedMode === "maintenance" &&
                    "Maintenance mode - system operations paused."}
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
