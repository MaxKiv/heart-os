import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { Droplets, TrendingUp, TrendingDown } from "lucide-react";

interface FlowData {
  name: string;
  value: number;
  unit: string;
  trend: "up" | "down" | "stable";
  normal: { min: number; max: number };
}

interface FlowRateMonitorProps {
  flows?: FlowData[];
  maxValue?: number;
}

// Mock data for demonstration
const mockFlowData: FlowData[] = [
  {
    name: "Aortic Flow",
    value: 5.2,
    unit: "L/min",
    trend: "up",
    normal: { min: 4.0, max: 6.0 },
  },
  {
    name: "Pulmonary Flow",
    value: 4.8,
    unit: "L/min",
    trend: "stable",
    normal: { min: 4.0, max: 6.0 },
  },
  {
    name: "Mitral Flow",
    value: 3.2,
    unit: "L/min",
    trend: "down",
    normal: { min: 3.0, max: 5.0 },
  },
  {
    name: "Tricuspid Flow",
    value: 3.0,
    unit: "L/min",
    trend: "stable",
    normal: { min: 2.5, max: 4.5 },
  },
];

export function FlowRateMonitor({
  flows = mockFlowData,
  maxValue = 8,
}: FlowRateMonitorProps) {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "down":
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getStatusBadge = (flow: FlowData) => {
    const isNormal =
      flow.value >= flow.normal.min && flow.value <= flow.normal.max;
    const isHigh = flow.value > flow.normal.max;

    if (isNormal) {
      return (
        <Badge variant="default" className="bg-green-500">
          Normal
        </Badge>
      );
    } else if (isHigh) {
      return <Badge variant="destructive">High</Badge>;
    } else {
      return (
        <Badge variant="secondary" className="bg-yellow-500">
          Low
        </Badge>
      );
    }
  };

  const getProgressColor = (flow: FlowData) => {
    const isNormal =
      flow.value >= flow.normal.min && flow.value <= flow.normal.max;
    const isHigh = flow.value > flow.normal.max;

    if (isNormal) return "bg-green-500";
    if (isHigh) return "bg-red-500";
    return "bg-yellow-500";
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Droplets className="w-5 h-5 text-blue-500" />
          Flow Rate Monitor
        </CardTitle>
        <CardDescription>Real-time cardiac flow measurements</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {flows.map((flow) => (
          <div key={flow.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-medium">{flow.name}</span>
                {getTrendIcon(flow.trend)}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono">
                  {flow.value.toFixed(1)} {flow.unit}
                </span>
                {getStatusBadge(flow)}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  {flow.normal.min} {flow.unit}
                </span>
                <span>
                  {flow.normal.max} {flow.unit}
                </span>
              </div>
              <div className="relative">
                <Progress
                  value={(flow.value / maxValue) * 100}
                  className="h-2"
                />
                <div
                  className={`absolute top-0 left-0 h-2 rounded-full ${getProgressColor(flow)}`}
                  style={{ width: `${(flow.value / maxValue) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>
                  Normal: {flow.normal.min}-{flow.normal.max} {flow.unit}
                </span>
                <span>
                  Max: {maxValue} {flow.unit}
                </span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
