import { useState } from "react";
import { PressureChart } from "./PressureChart";
import { VentricularVolumeChart } from "./VentricularVolumeChart";
import { VideoStream } from "./VideoStream";
import { ValveControl } from "./ValveControl";
import { FlowRateMonitor } from "./FlowRateMonitor";
import { SystemControl } from "./SystemControl";
import { VitalSigns } from "./VitalSigns";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { RefreshCw, Settings, Play, Pause } from "lucide-react";

export interface DashboardWidgetsProps {
  onRefresh?: () => void;
  isRealTime?: boolean;
  onRealTimeToggle?: () => void;
}

export function DashboardWidgets({
  onRefresh,
  isRealTime = true,
  onRealTimeToggle,
}: DashboardWidgetsProps) {
  const [systemMode, setSystemMode] = useState("auto");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    // Simulate refresh delay
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleValveToggle = (valveName: string) => {
    console.log(`Toggling valve: ${valveName}`);
    // Implement valve control logic here
  };

  const handleModeChange = (mode: string) => {
    setSystemMode(mode);
    console.log(`System mode changed to: ${mode}`);
    // Implement mode change logic here
  };

  return (
    <div className="pt-20 p-6 bg-gray-50 min-h-screen">
      {/* Header Controls */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Heart Mockloop Dashboard
          </h1>
          <p className="text-gray-600">
            Real-time monitoring and control system
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={systemMode} onValueChange={handleModeChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">Auto Mode</SelectItem>
              <SelectItem value="manual">Manual Mode</SelectItem>
              <SelectItem value="calibration">Calibration</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={onRealTimeToggle}
            className="flex items-center gap-1"
          >
            {isRealTime ? (
              <>
                <Pause className="w-4 h-4" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Resume
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1"
          >
            <RefreshCw
              className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Row 1: Charts */}
        <div className="xl:col-span-2">
          <PressureChart isRealTime={isRealTime} />
        </div>
        <div>
          <VitalSigns />
        </div>

        {/* Row 2: Volume Chart and Flow Monitor */}
        <div className="xl:col-span-2">
          <VentricularVolumeChart isRealTime={isRealTime} />
        </div>
        <div>
          <FlowRateMonitor />
        </div>

        {/* Row 3: Video Streams */}
        <div>
          <VideoStream
            title="Mockloop Camera"
            description="External view of the heart mockloop system"
            isLive={isRealTime}
          />
        </div>
        <div>
          <VideoStream
            title="Internal Heart View"
            description="Endoscopic view inside the heart chambers"
            isLive={isRealTime}
          />
        </div>
        <div>
          <ValveControl
            onValveToggle={handleValveToggle}
            isReadOnly={systemMode === "auto"}
          />
        </div>

        {/* Row 4: System Control */}
        <div className="xl:col-span-3">
          <SystemControl
            currentMode={systemMode}
            onModeChange={handleModeChange}
          />
        </div>
      </div>
    </div>
  );
}
