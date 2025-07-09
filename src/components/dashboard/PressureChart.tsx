import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface PressureData {
  time: string;
  afterload: number;
  preload: number;
}

interface PressureChartProps {
  data?: PressureData[];
  isRealTime?: boolean;
}

// Mock data for demonstration
const mockPressureData: PressureData[] = [
  { time: "00:00", afterload: 120, preload: 80 },
  { time: "00:05", afterload: 115, preload: 85 },
  { time: "00:10", afterload: 130, preload: 75 },
  { time: "00:15", afterload: 125, preload: 82 },
  { time: "00:20", afterload: 118, preload: 88 },
  { time: "00:25", afterload: 135, preload: 78 },
  { time: "00:30", afterload: 122, preload: 86 },
  { time: "00:35", afterload: 128, preload: 80 },
  { time: "00:40", afterload: 115, preload: 90 },
  { time: "00:45", afterload: 132, preload: 76 },
];

export function PressureChart({
  data = mockPressureData,
  isRealTime = false,
}: PressureChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Pressure Monitoring
          {isRealTime && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-600 font-medium">Live</span>
            </div>
          )}
        </CardTitle>
        <CardDescription>
          Real-time afterload and preload pressure measurements
        </CardDescription>
      </CardHeader>
      <CardContent className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis
              dataKey="time"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              fontSize={12}
              tickLine={false}
              axisLine={false}
              domain={[0, 200]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid rgba(0, 0, 0, 0.1)",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="afterload"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#ef4444", strokeWidth: 2 }}
              name="Afterload (mmHg)"
            />
            <Line
              type="monotone"
              dataKey="preload"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#3b82f6", strokeWidth: 2 }}
              name="Preload (mmHg)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
