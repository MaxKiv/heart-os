import { useState, useEffect, useRef } from 'react';
import Chart, { ChartDataPoint, DataSeries } from './ui/Chart';

/**
 * Raw measurement data structure from the backend API
 */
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

/**
 * Configuration for each chart including data extraction logic
 */
interface ChartConfig {
  title: string;
  yAxisLabel: string;
  series: DataSeries[];
  extractData: (data: MeasurementData) => Record<string, number>;
}


/**
 * TimeSeriesPlots component that orchestrates multiple real-time charts.
 * This component handles data polling from the backend and manages state
 * for multiple chart instances using the generic Chart component.
 */

export default function TimeSeriesPlots() {
  const [chartData, setChartData] = useState<Record<string, ChartDataPoint[]>>({});
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const SERVER_URL = import.meta.env.VITE_SERVER_URL;
  const POLL_INTERVAL = 50; // 50ms for smooth updates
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
        leftPreload: data.left_preload_pressure_mmHg,
        rightPreload: data.right_preload_pressure_mmHg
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
        leftAfterload: data.left_afterload_pressure_mmHg,
        rightAfterload: data.right_afterload_pressure_mmHg
      })
    },
    {
      title: "Cardiac Output Flows",
      yAxisLabel: "Flow Rate (L/s)",
      series: [
        { key: "leftOutput", label: "Left Output", color: "#10b981" },
        { key: "rightOutput", label: "Right Output", color: "#8b5cf6" }
      ],
      extractData: (data: MeasurementData) => ({
        leftOutput: data.left_cardiac_output_L_per_s,
        rightOutput: data.right_cardiac_output_L_per_s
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
      const timeValue = measurementData.simulation_time;

      // Update data for all charts
      setChartData(prev => {
        const newChartData = { ...prev };

        chartConfigs.forEach((config, index) => {
          const chartKey = `chart-${index}`;
          const extractedData = config.extractData(measurementData);
          
          const dataPoint: ChartDataPoint = {
            time: timeValue,
            ...extractedData
          };

          // Get existing data for this chart
          const existingData = newChartData[chartKey] || [];

          // Check if simulation time went backwards (indicating a reset)
          if (existingData.length > 0 && dataPoint.time < existingData[existingData.length - 1].time) {
            // Reset the chart with just the new data point
            newChartData[chartKey] = [dataPoint];
          } else {
            const newData = [...existingData, dataPoint];
            const trimmedData = newData.slice(-MAX_DATA_POINTS);
            newChartData[chartKey] = trimmedData;
          }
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
