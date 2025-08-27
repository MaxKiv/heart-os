import { useState, useEffect, useRef } from 'react';
import Chart, { ChartDataPoint, DataSeries } from './ui/Chart';

interface MeasurementData {
  left_preload_pressure_mmhg: number;
  right_afterload_pressure_mmhg: number;
  left_afterload_pressure_mmhg: number;
  right_preload_pressure_mmhg: number;
  systemic_flow_l_per_min: number;
  pulmonary_flow_l_per_min: number;
  heart_rate: number;
  pressure: number;
  systole_ratio: number;
  systemic_resistance: number;
  pulmonary_resistance: number;
  left_afterload_compliance: number;
  right_afterload_compliance: number;
  time: number;
}

interface ChartConfig {
  title: string;
  yAxisLabel: string;
  series: DataSeries[];
  extractData: (data: MeasurementData) => Record<string, number>;
}


export default function TimeSeriesPlots() {
  const [chartData, setChartData] = useState<Record<string, ChartDataPoint[]>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const t0Ref = useRef<number | null>(null);

  const SERVER_URL = import.meta.env.VITE_SERVER_URL;
  const POLL_INTERVAL = 100; // 100ms for smooth updates
  const MAX_DATA_POINTS = 200; // Keep last 200 points for performance

  // Define chart configurations
  const chartConfigs: ChartConfig[] = [
    {
      title: "Preload Pressures",
      yAxisLabel: "Pressure (mmHg)",
      series: [
        { key: "leftPreload", label: "Left Preload", color: "#ef4444" },
        { key: "rightPreload", label: "Right Preload", color: "#3b82f6" }
      ],
      extractData: (data: MeasurementData) => ({
        leftPreload: data.left_preload_pressure_mmhg,
        rightPreload: data.right_preload_pressure_mmhg
      })
    },
    {
      title: "Afterload Pressures",
      yAxisLabel: "Pressure (mmHg)",
      series: [
        { key: "leftAfterload", label: "Left Afterload", color: "#f97316" },
        { key: "rightAfterload", label: "Right Afterload", color: "#06b6d4" }
      ],
      extractData: (data: MeasurementData) => ({
        leftAfterload: data.left_afterload_pressure_mmhg,
        rightAfterload: data.right_afterload_pressure_mmhg
      })
    },
    {
      title: "Flows",
      yAxisLabel: "Flow (L/s)",
      series: [
        { key: "leftOutput", label: "Left Output", color: "#10b981" },
        { key: "rightOutput", label: "Right Output", color: "#8b5cf6" }
      ],
      extractData: (data: MeasurementData) => ({
        leftOutput: data.systemic_flow_l_per_min,
        rightOutput: data.pulmonary_flow_l_per_min
      })
    },
    {
      title: "Cardiac Output",
      yAxisLabel: "No idea (xyz)",
      series: [
        { key: "output", label: "Cardiac Output", color: "#da4646ff" },
      ],
      extractData: (data: MeasurementData) => ({
        output: data.systemic_flow_l_per_min + data.pulmonary_flow_l_per_min
      })
    }
  ];

  const fetchMeasurements = async () => {
    try {
      const response = await fetch(`${SERVER_URL}/measurements`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const measurementData: MeasurementData = await response.json();

      const t_ns = measurementData.time;
      if (t0Ref.current === null || t_ns < t0Ref.current) {
        t0Ref.current = t_ns;
        setChartData({});
      }

      const t_rel_s = (t_ns - (t0Ref.current ?? t_ns)) / 1e9;

      // Update data for all charts
      setChartData(prev => {
        const newChartData = { ...prev };

        chartConfigs.forEach((config, index) => {
          const chartKey = `chart-${index}`;
          const extractedData = config.extractData(measurementData);
          
          const dataPoint: ChartDataPoint = {
            time: t_rel_s,
            ...extractedData
          };

          const existingData = newChartData[chartKey] || [];
          const newData = [...existingData, dataPoint];
          const trimmedData = newData.slice(-MAX_DATA_POINTS);
          newChartData[chartKey] = trimmedData;
        });

        return newChartData;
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
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {chartConfigs.map((config, index) => {
        const chartKey = `chart-${index}`;
        const data = chartData[chartKey] || [];
        
        return (
          <Chart
            key={chartKey}
            title={config.title}
            data={data}
            series={config.series}
            yAxisLabel={config.yAxisLabel}
          />
        );
      })}
    </div>
  );
}
