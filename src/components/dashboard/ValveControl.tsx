import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import { Activity, Heart, Zap } from "lucide-react";

interface ValveState {
  name: string;
  isOpen: boolean;
  pressure: number;
  flow: number;
}

interface ValveControlProps {
  valves?: ValveState[];
  onValveToggle: (valveName: string) => void;
  isReadOnly?: boolean;
}

// Mock data for demonstration
const mockValves: ValveState[] = [
  { name: "Mitral Valve", isOpen: true, pressure: 82, flow: 4.2 },
  { name: "Tricuspid Valve", isOpen: true, pressure: 78, flow: 3.8 },
  { name: "Aortic Valve", isOpen: false, pressure: 120, flow: 0.0 },
  { name: "Pulmonary Valve", isOpen: false, pressure: 25, flow: 0.0 },
];

export function ValveControl({
  valves = mockValves,
  onValveToggle,
  isReadOnly = false,
}: ValveControlProps) {
  const getValveIcon = (valveName: string) => {
    if (valveName.includes("Mitral") || valveName.includes("Tricuspid")) {
      return Heart;
    }
    return Activity;
  };

  const getStatusColor = (isOpen: boolean) => {
    return isOpen ? "bg-green-500" : "bg-gray-400";
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5" />
          Valve Control
        </CardTitle>
        <CardDescription>
          Monitor and control heart valve states
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {valves.map((valve) => {
          const Icon = getValveIcon(valve.name);
          return (
            <div
              key={valve.name}
              className="flex items-center justify-between p-4 rounded-lg border bg-card"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Icon className="w-6 h-6 text-gray-600" />
                  <div
                    className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full ${getStatusColor(valve.isOpen)}`}
                  />
                </div>
                <div>
                  <h4 className="font-medium">{valve.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Pressure: {valve.pressure} mmHg</span>
                    <span>Flow: {valve.flow} L/min</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={valve.isOpen ? "default" : "secondary"}>
                  {valve.isOpen ? "Open" : "Closed"}
                </Badge>

                {!isReadOnly && (
                  <Switch
                    checked={valve.isOpen}
                    onCheckedChange={() => onValveToggle(valve.name)}
                  />
                )}
              </div>
            </div>
          );
        })}

        {isReadOnly && (
          <div className="text-center py-2">
            <p className="text-sm text-gray-500">
              Read-only mode - Controls disabled
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
