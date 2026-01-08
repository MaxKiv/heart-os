import Plot from "react-plotly.js";
import type { Data } from "plotly.js";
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

  const times = data.map((d) => d.time);
  const xMin = times.length > 0 ? Math.min(...times) : 0;
  const xMax = times.length > 0 ? Math.max(...times) : 10;

  const traces: Data[] = series.map((s): Data => ({
    x: data.map((d) => d.time),
    y: data.map((d) => d[s.key]),
    type: "scatter",
    mode: "lines",
    name: s.label,
    line: { color: s.color, width: 2 },
  }));

  return (
    <Card className={`h-full ${className}`}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <Plot
          data={traces}
          layout={{
            autosize: true,
            margin: { l: 50, r: 10, t: 10, b: 40 },
            xaxis: {
              title: { text: "Time (s)" },
              range: [xMin, xMax],
              tickformat: ".1f",
            },
            yaxis: {
              title: { text: yAxisLabel },
              automargin: true,
            },
            legend: {
              orientation: "h",
              x: 0,
              y: 1.1,
            },
          }}
          style={{ width: "100%", height: "100%" }}
          useResizeHandler
          config={{
            displayModeBar: false,
            responsive: true,
          }}
        />
      </CardContent>
    </Card>
  );
}
