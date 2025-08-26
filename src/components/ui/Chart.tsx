import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./card";

export interface ChartDataPoint {
  time: number;
  [key: string]: number;
}

export interface DataSeries {
  key: string;
  label: string;
  color: string;
}

export interface ChartProps {
  title: string;
  data: ChartDataPoint[];
  series: DataSeries[];
  yAxisLabel: string;
  className?: string;
}

export default function Chart({
  title,
  data,
  series,
  yAxisLabel,
  className = ""
}: ChartProps) {

  const generateXAxisTicks = () => {
    if (data.length === 0) return [0, 5, 10];
    
    const minTime = Math.min(...data.map(d => d.time));
    const maxTime = Math.max(...data.map(d => d.time));
    const ticks = [];
    
    const startTick = Math.ceil(minTime / 5) * 5;
    
    for (let tick = startTick; tick <= maxTime; tick += 5) {
      ticks.push(tick);
    }
    
    if (ticks.length < 2) {
      ticks.push(Math.floor(minTime), Math.ceil(maxTime));
    }
    
    return ticks;
  };
  
  return (
    <Card className={`h-full ${className}`}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis 
              dataKey="time" 
              type="number"
              scale="linear"
              domain={data.length > 1 ? ['dataMin', 'dataMax'] : [0, 10]}
              tickFormatter={(value) => `${value.toFixed(1)}s`}
              stroke="#6b7280"
              ticks={generateXAxisTicks()}
            />
            <YAxis 
              label={{ 
                value: yAxisLabel, 
                angle: -90, 
                position: 'insideLeft',
                style: { textAnchor: 'middle' }
              }}
              stroke="#6b7280"
              domain={['auto', 'auto']}
            />
            <Tooltip 
              formatter={(value: number, name: string) => [value.toFixed(3), name]}
              labelFormatter={(label) => `Time: ${label.toFixed(1)}s`}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '6px'
              }}
            />
            <Legend />
            {series.map((seriesItem) => (
              <Line 
                key={seriesItem.key}
                type="monotone" 
                dataKey={seriesItem.key} 
                stroke={seriesItem.color}
                strokeWidth={2}
                dot={false}
                name={seriesItem.label}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
