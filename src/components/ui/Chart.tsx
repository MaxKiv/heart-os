import { useMemo } from "react";
import Plot from "react-plotly.js";
import type { Data, Layout, Config } from "plotly.js";
import { Card, CardContent, CardHeader, CardTitle } from "./card";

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
  className = "",
}: ChartProps) {
  // Assume time is monotonic increasing; avoid Math.min/max(...times) cost
  const tFirst = data.length > 0 ? data[0].time : 0;
  const tLast = data.length > 0 ? data[data.length - 1].time : 10;

  // Show a sliding window (keeps x-axis stable-ish and avoids heavy recompute)
  const WINDOW_S = 10;
  const xMin = Math.max(tFirst, tLast - WINDOW_S);
  const xMax = Math.max(xMin + 0.001, tLast);

  const traces: Data[] = useMemo(() => {
    // Use scattergl for faster streaming line rendering
    return series.map(
      (s): Data => ({
        x: data.map((d) => d.time),
        y: data.map((d) => d[s.key]),
        type: "scattergl",
        mode: "lines",
        name: s.label,
        line: { color: s.color, width: 2 },
        hoverinfo: "x+y+name",
      })
    );
  }, [data, series]);

  const layout: Partial<Layout> = useMemo(
    () => ({
      autosize: true,
      margin: { l: 50, r: 10, t: 10, b: 40 },
      xaxis: {
        title: { text: "Time (s)" },
        range: [xMin, xMax],
        tickformat: ".1f",
        fixedrange: true, // reduce interaction overhead; remove if you want zoom/pan
      },
      yaxis: {
        title: { text: yAxisLabel },
        automargin: true,
        fixedrange: true, // reduce interaction overhead; remove if you want zoom/pan
      },
      legend: {
        orientation: "h",
        x: 0,
        y: 1.1,
      },
    }),
    [xMin, xMax, yAxisLabel]
  );

  const config: Partial<Config> = useMemo(
    () => ({
      displayModeBar: false,
      responsive: true,
      // keep hover enabled; if you want max performance, set staticPlot: true
      // staticPlot: true,
    }),
    []
  );

  return (
    <Card className={`h-full ${className}`}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <Plot
          data={traces}
          layout={layout}
          style={{ width: "100%", height: "100%" }}
          useResizeHandler
          config={config}
        />
      </CardContent>
    </Card>
  );
}