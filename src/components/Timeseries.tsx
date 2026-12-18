import { useState, useEffect, useRef } from "react";
import Chart, { ChartDataPoint, DataSeries } from "./ui/Chart";
import { websocketUrl } from "../lib/api";

// #[derive(Debug, Clone, Serialize)]
// pub struct Report {
//     // Sensor data
//     pulmonary_preload_pressure_mmhg: f32,
//     systemic_preload_pressure_mmhg: f32,
//     pulmonary_afterload_pressure_mmhg: f32,
//     systemic_afterload_pressure_mmhg: f32,
//     systemic_flow_l_per_min: f32,
//     pulmonary_flow_l_per_min: f32,
//     systemic_compliance_actual_pressure_mbar: f32,
//     pulmonary_compliance_actual_pressure_mbar: f32,
//
//     // Heart controller
//     heart_controller_enable: bool,
//     heart_rate: Option<f32>,
//     pressure_mbar: Option<f32>,
//     systole_ratio: Option<f32>,
//
//     // Mockloop controller
//     mockloop_controller_enable: bool,
//     systemic_resistance: Option<f32>,
//     pulmonary_resistance: Option<f32>,
//     systemic_compliance_mbar: Option<f32>,
//     pulmonary_compliance_mbar: Option<f32>,
//
//     // Metadata
//     time: i64,
//     experiment_id: String,
//     experiment_name: String,
//     experiment_description: String,
// }

interface MeasurementData {
  pulmonary_preload_pressure_mmhg: number;
  systemic_preload_pressure_mmhg: number;
  pulmonary_afterload_pressure_mmhg: number;
  systemic_afterload_pressure_mmhg: number;
  systemic_flow_l_per_min: number;
  pulmonary_flow_l_per_min: number;
  heart_actual_pressure_mbar: number;
  systemic_compliance_actual_pressure_mbar: number;
  pulmonary_compliance_actual_pressure_mbar: number;
  heart_controller_enable: boolean,
  heart_rate: number;
  pressure_mbar: number;
  systole_ratio: number;
  systemic_resistance: number;
  pulmonary_resistance: number;
  systemic_compliance_mbar: number;
  pulmonary_compliance_mbar: number;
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

  const MAX_DATA_POINTS = 200; // last N points per chart
  const UI_FPS = 30; // redraw charts at 20Hz (instead of 100Hz)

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
    {
      title: "Systemic Compliance",
      yAxisLabel: "Pressure (millibar)",
      series: [
        { key: "systemicComplianceSetpoint", label: "Systemic Compliance Setpoint", color: "#ef4444" },
        { key: "systemicComplianceActual", label: "Actual Systemic Compliance", color: "#3b82f6" },
      ],
      extractData: (data) => ({
        systemicComplianceSetpoint: data.systemic_compliance_mbar,
        systemicComplianceActual: data.systemic_compliance_actual_pressure_mbar,
      }),
    },
    {
      title: "Pulmonary Compliance",
      yAxisLabel: "Pressure (millibar)",
      series: [
        { key: "pulmonaryComplianceSetpoint", label: "Pulmonary Compliance Setpoint", color: "#ef4444" },
        { key: "pulmonaryComplianceActual", label: "Actual Pulmonary Compliance", color: "#3b82f6" },
      ],
      extractData: (data) => ({
        pulmonaryComplianceSetpoint: data.pulmonary_compliance_mbar,
        pulmonaryComplianceActual: data.pulmonary_compliance_actual_pressure_mbar,
      }),
    },
    {
      title: "Heart Pressure",
      yAxisLabel: "Pressure (millibar)",
      series: [
        { key: "HeartPressureSetpoint", label: "Heart Pressure Setpoint", color: "#ef4444" },
        { key: "HeartPressureActual", label: "Actual Heart Pressure", color: "#3b82f6" },
      ],
      extractData: (data) => ({
        HeartPressureSetpoint: data.pressure_mbar,
        HeartPressureActual: data.heart_actual_pressure_mbar,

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
    ensureBuffers();

    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let disposed = false;

    const connect = () => {
      if (disposed) return;

      ws = new WebSocket(websocketUrl("/ws/measurements"));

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

      ws.onclose = () => {
        if (!disposed) {
          reconnectTimer = window.setTimeout(connect, 2000);
        }
      };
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

    connect();

    return () => {
      disposed = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      window.clearInterval(timer);
      ws?.close();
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
