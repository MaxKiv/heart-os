import { useState, useEffect, useRef } from "react";
import Chart, { ChartDataPoint, DataSeries } from "./ui/Chart";

interface MeasurementData {
  systemic_preload_pressure_mmhg: number;
  pulmonary_afterload_pressure_mmhg: number;
  systemic_afterload_pressure_mmhg: number;
  pulmonary_preload_pressure_mmhg: number;
  systemic_flow_l_per_min: number;
  pulmonary_flow_l_per_min: number;
  heart_rate: number;
  pressure: number;
  systole_ratio: number;
  systemic_resistance: number;
  pulmonary_resistance: number;
  systemic_afterload_compliance: number;
  pulmonary_afterload_compliance: number;
  time: number; // ns
}

interface ChartConfig {
  title: string;
  yAxisLabel: string;
  series: DataSeries[];
  extractData: (data: MeasurementData) => Record<string, number>;
}

class RingBuffer<T> {
  private buf: Array<T | undefined>;
  private head = 0;
  private size = 0;

  constructor(private capacity: number) {
    this.buf = new Array<T | undefined>(capacity);
  }

  clear() {
    this.buf = new Array<T | undefined>(this.capacity);
    this.head = 0;
    this.size = 0;
  }

  push(item: T) {
    this.buf[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    this.size = Math.min(this.size + 1, this.capacity);
  }

  toArray(): T[] {
    // Oldest -> newest
    const out: T[] = new Array(this.size);
    const start = (this.head - this.size + this.capacity) % this.capacity;
    for (let i = 0; i < this.size; i++) {
      const idx = (start + i) % this.capacity;
      out[i] = this.buf[idx] as T;
    }
    return out;
  }
}

export default function TimeSeriesPlots() {
  const [chartData, setChartData] = useState<Record<string, ChartDataPoint[]>>(
    {}
  );

  const t0Ref = useRef<number | null>(null);
  const pendingRef = useRef<MeasurementData[]>([]);
  const buffersRef = useRef<Record<string, RingBuffer<ChartDataPoint>>>({});

  const SERVER_URL = import.meta.env.VITE_SERVER_URL as string | undefined;
  const MAX_DATA_POINTS = 200; // last N points per chart
  const UI_FPS = 20; // redraw charts at 20Hz (instead of 100Hz)

  const chartConfigs: ChartConfig[] = [
    {
      title: "Preload Pressures",
      yAxisLabel: "Pressure (mmHg)",
      series: [
        { key: "systemicPreload", label: "Systemic Preload", color: "#ef4444" },
        {
          key: "pulmonaryPreload",
          label: "Pulmonary Preload",
          color: "#3b82f6",
        },
      ],
      extractData: (data) => ({
        systemicPreload: data.systemic_preload_pressure_mmhg,
        pulmonaryPreload: data.pulmonary_preload_pressure_mmhg,
      }),
    },
    {
      title: "Afterload Pressures",
      yAxisLabel: "Pressure (mmHg)",
      series: [
        {
          key: "systemicAfterload",
          label: "Systemic Afterload",
          color: "#ef4444",
        },
        {
          key: "pulmonaryAfterload",
          label: "Pulmonary Afterload",
          color: "#3b82f6",
        },
      ],
      extractData: (data) => ({
        systemicAfterload: data.systemic_afterload_pressure_mmhg,
        pulmonaryAfterload: data.pulmonary_afterload_pressure_mmhg,
      }),
    },
    {
      title: "Flows",
      yAxisLabel: "Flow (L/min)",
      series: [
        { key: "systemicFlow", label: "Systemic Flow", color: "#ef4444" },
        { key: "pulmonaryFlow", label: "Pulmonary Flow", color: "#3b82f6" },
      ],
      extractData: (data) => ({
        systemicFlow: data.systemic_flow_l_per_min,
        pulmonaryFlow: data.pulmonary_flow_l_per_min,
      }),
    },
    {
      title: "Cardiac Output",
      yAxisLabel: "Flow (L/min)",
      series: [{ key: "output", label: "Cardiac Output", color: "#da4646ff" }],
      extractData: (data) => ({
        output: data.systemic_flow_l_per_min + data.pulmonary_flow_l_per_min,
      }),
    },
  ];

  // Ensure buffers exist for each chart key
  const ensureBuffers = () => {
    for (let i = 0; i < chartConfigs.length; i++) {
      const chartKey = `chart-${i}`;
      if (!buffersRef.current[chartKey]) {
        buffersRef.current[chartKey] = new RingBuffer<ChartDataPoint>(
          MAX_DATA_POINTS
        );
      }
    }
  };

  const hardReset = (newT0: number) => {
    t0Ref.current = newT0;
    pendingRef.current = [];
    buffersRef.current = {};
    ensureBuffers();
    setChartData({});
  };

  useEffect(() => {
    if (!SERVER_URL) {
      console.error("SERVER_URL is not defined");
      return;
    }

    ensureBuffers();

    const wsUrl = SERVER_URL.replace(/^http/, "ws") + "/ws/measurements";
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      try {
        const measurementData: MeasurementData = JSON.parse(event.data);

        const t_ns = measurementData.time;
        if (t0Ref.current === null || t_ns < t0Ref.current) {
          hardReset(t_ns);
        }

        // Buffer samples; do NOT setState here
        pendingRef.current.push(measurementData);
      } catch (err) {
        console.error("Failed to handle WebSocket measurement message:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    // UI update loop (batch + throttle)
    const intervalMs = Math.max(10, Math.floor(1000 / UI_FPS));
    const timer = window.setInterval(() => {
      const batch = pendingRef.current;
      if (batch.length === 0) return;

      pendingRef.current = [];

      // Process the batch into ring buffers
      for (const measurement of batch) {
        const t_ns = measurement.time;
        const t0 = t0Ref.current ?? t_ns;
        const t_rel_s = (t_ns - t0) / 1e9;

        chartConfigs.forEach((config, index) => {
          const chartKey = `chart-${index}`;
          const extracted = config.extractData(measurement);

          const point: ChartDataPoint = {
            time: t_rel_s,
            ...extracted,
          };

          const buf = buffersRef.current[chartKey];
          if (buf) buf.push(point);
        });
      }

      // Snapshot buffers to React state (one render per tick)
      const next: Record<string, ChartDataPoint[]> = {};
      for (let i = 0; i < chartConfigs.length; i++) {
        const chartKey = `chart-${i}`;
        next[chartKey] = buffersRef.current[chartKey]?.toArray() ?? [];
      }
      setChartData(next);
    }, intervalMs);

    return () => {
      window.clearInterval(timer);
      ws.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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