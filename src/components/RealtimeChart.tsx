import { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartDataPoint {
  time: number;
  leftValue: number;
  rightValue: number;
}

interface MeasurementData {
  left_afterload_pressure_mmHg: number;
  right_afterload_pressure_mmHg: number;
  left_preload_pressure_mmHg: number;
  right_preload_pressure_mmHg: number;
  left_cardiac_output_L_per_s: number;
  right_cardiac_output_L_per_s: number;
  heart_rate: number;
  pressure: number;
  systole_ratio: number;
  systemic_resistance: number;
  pulmonary_resistance: number;
  left_afterload_compliance: number;
  right_afterload_compliance: number;
  simulation_time: number;
  experiment: {
    is_running: boolean;
    experiment_id: string | null;
    experiment_name: string | null;
    table_name: string | null;
    duration_seconds: number;
  };
  timestamp: number;
}

type DataType = 'preload' | 'afterload' | 'flow';

interface RealtimeChartProps {
  title: string;
  leftLabel: string;
  rightLabel: string;
  yAxisLabel: string;
  dataType: DataType;
  leftColor?: string;
  rightColor?: string;
}

const BACKEND_URL = 'http://localhost:8080';
const POLL_INTERVAL = 50; // 50ms for smooth updates
const MAX_DATA_POINTS = 200; // Keep last 200 points for performance

export default function RealtimeChart({
  title,
  leftLabel,
  rightLabel,
  yAxisLabel,
  dataType,
  leftColor = "#ef4444",
  rightColor = "#3b82f6"
}: RealtimeChartProps) {
  const [data, setData] = useState<ChartDataPoint[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const extractDataPoint = (measurementData: MeasurementData): ChartDataPoint => {
    const timeValue = measurementData.simulation_time;
    
    switch (dataType) {
      case 'preload':
        return {
          time: timeValue,
          leftValue: measurementData.left_preload_pressure_mmHg,
          rightValue: measurementData.right_preload_pressure_mmHg,
        };
      case 'afterload':
        return {
          time: timeValue,
          leftValue: measurementData.left_afterload_pressure_mmHg,
          rightValue: measurementData.right_afterload_pressure_mmHg,
        };
      case 'flow':
        return {
          time: timeValue,
          leftValue: measurementData.left_cardiac_output_L_per_s,
          rightValue: measurementData.right_cardiac_output_L_per_s,
        };
      default:
        return { time: timeValue, leftValue: 0, rightValue: 0 };
    }
  };

  const fetchMeasurements = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/measurements`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const measurementData: MeasurementData = await response.json();

      // Extract relevant data point for this chart
      const dataPoint = extractDataPoint(measurementData);

      // Update chart data with rolling window
      setData(prev => {
        // Check if simulation time went backwards (indicating a reset)
        if (prev.length > 0 && dataPoint.time < prev[prev.length - 1].time) {
          // Reset the chart with just the new data point
          return [dataPoint];
        }
        
        const newData = [...prev, dataPoint];
        const trimmedData = newData.slice(-MAX_DATA_POINTS);
        return trimmedData;
      });
      
    } catch (err) {
      console.error('Failed to fetch measurements:', err);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchMeasurements();
    
    // Set up polling
    intervalRef.current = setInterval(fetchMeasurements, POLL_INTERVAL);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [dataType]);

  // Generate sparse X-axis ticks (every 5 seconds)
  const generateXAxisTicks = () => {
    if (data.length === 0) return [0, 5, 10];
    
    const minTime = Math.min(...data.map(d => d.time));
    const maxTime = Math.max(...data.map(d => d.time));
    const ticks = [];
    
    // Start from the first multiple of 5 at or after minTime
    const startTick = Math.ceil(minTime / 5) * 5;
    
    for (let tick = startTick; tick <= maxTime; tick += 5) {
      ticks.push(tick);
    }
    
    // Ensure we have at least 2 ticks
    if (ticks.length < 2) {
      ticks.push(Math.floor(minTime), Math.ceil(maxTime));
    }
    
    return ticks;
  };
  
  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart 
            data={data} 
          >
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
            <Line 
              type="monotone" 
              dataKey="leftValue" 
              stroke={leftColor}
              strokeWidth={2}
              dot={false}
              name={leftLabel}
              connectNulls={false}
              isAnimationActive={false}
            />
            <Line 
              type="monotone" 
              dataKey="rightValue" 
              stroke={rightColor}
              strokeWidth={2}
              dot={false}
              name={rightLabel}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
