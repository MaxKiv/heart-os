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

interface VolumeData {
  time: string;
  leftVentricle: number;
  rightVentricle: number;
}

interface VentricularVolumeChartProps {
  data?: VolumeData[];
  isRealTime?: boolean;
}

// Mock data for demonstration
const mockVolumeData: VolumeData[] = [
  { time: "00:00", leftVentricle: 120, rightVentricle: 110 },
  { time: "00:05", leftVentricle: 115, rightVentricle: 105 },
  { time: "00:10", leftVentricle: 130, rightVentricle: 115 },
  { time: "00:15", leftVentricle: 125, rightVentricle: 112 },
  { time: "00:20", leftVentricle: 118, rightVentricle: 108 },
  { time: "00:25", leftVentricle: 135, rightVentricle: 118 },
  { time: "00:30", leftVentricle: 122, rightVentricle: 113 },
  { time: "00:35", leftVentricle: 128, rightVentricle: 116 },
  { time: "00:40", leftVentricle: 115, rightVentricle: 107 },
  { time: "00:45", leftVentricle: 132, rightVentricle: 119 },
];

export function VentricularVolumeChart({
  data = mockVolumeData,
  isRealTime = false,
}: VentricularVolumeChartProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Ventricular Volume
          {isRealTime && (
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-600 font-medium">Live</span>
            </div>
          )}
        </CardTitle>
        <CardDescription>
          Left and right ventricular volume measurements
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
              dataKey="leftVentricle"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2 }}
              name="Left Ventricle (mL)"
            />
            <Line
              type="monotone"
              dataKey="rightVentricle"
              stroke="#06b6d4"
              strokeWidth={2}
              dot={{ fill: "#06b6d4", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: "#06b6d4", strokeWidth: 2 }}
              name="Right Ventricle (mL)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
