import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Heart, Activity, Thermometer, Gauge } from "lucide-react";

interface VitalSign {
  name: string;
  value: number;
  unit: string;
  status: "normal" | "warning" | "critical";
  icon: React.ComponentType<{ className?: string }>;
  range: { min: number; max: number };
}

interface VitalSignsProps {
  vitals?: VitalSign[];
}

// Mock data for demonstration
const mockVitals: VitalSign[] = [
  {
    name: "Heart Rate",
    value: 72,
    unit: "BPM",
    status: "normal",
    icon: Heart,
    range: { min: 60, max: 100 },
  },
  {
    name: "Blood Pressure",
    value: 120,
    unit: "mmHg",
    status: "normal",
    icon: Activity,
    range: { min: 90, max: 140 },
  },
  {
    name: "Temperature",
    value: 37.2,
    unit: "°C",
    status: "normal",
    icon: Thermometer,
    range: { min: 36.5, max: 37.5 },
  },
  {
    name: "Oxygen Saturation",
    value: 98,
    unit: "%",
    status: "normal",
    icon: Gauge,
    range: { min: 95, max: 100 },
  },
];

export function VitalSigns({ vitals = mockVitals }: VitalSignsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "text-green-600 bg-green-50";
      case "warning":
        return "text-yellow-600 bg-yellow-50";
      case "critical":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "normal":
        return (
          <Badge variant="default" className="bg-green-500">
            Normal
          </Badge>
        );
      case "warning":
        return (
          <Badge variant="secondary" className="bg-yellow-500">
            Warning
          </Badge>
        );
      case "critical":
        return <Badge variant="destructive">Critical</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          Vital Signs
        </CardTitle>
        <CardDescription>Real-time physiological measurements</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vitals.map((vital) => {
            const Icon = vital.icon;
            return (
              <div
                key={vital.name}
                className={`p-4 rounded-lg border-2 ${getStatusColor(vital.status)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{vital.name}</span>
                  </div>
                  {getStatusBadge(vital.status)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold">
                      {vital.value.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-600">{vital.unit}</span>
                  </div>

                  <div className="text-xs text-gray-500">
                    Normal: {vital.range.min}-{vital.range.max} {vital.unit}
                  </div>

                  {/* Visual indicator bar */}
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        vital.status === "normal"
                          ? "bg-green-500"
                          : vital.status === "warning"
                            ? "bg-yellow-500"
                            : "bg-red-500"
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            ((vital.value - vital.range.min) /
                              (vital.range.max - vital.range.min)) *
                              100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
