"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatNumber } from "@/lib/utils";

interface DataPoint {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
}

interface PriceChartProps {
  data: DataPoint[];
  color?: string;
  decimals?: number;
}

export default function PriceChart({
  data,
  color = "#6366f1",
  decimals = 2,
}: PriceChartProps) {
  const min = Math.min(...data.map((d) => d.low)) * 0.999;
  const max = Math.max(...data.map((d) => d.high)) * 1.001;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
        <XAxis
          dataKey="date"
          tick={{ fill: "#718096", fontSize: 10 }}
          tickFormatter={(v) => v.slice(5)}
          interval="preserveStartEnd"
        />
        <YAxis
          domain={[min, max]}
          tick={{ fill: "#718096", fontSize: 10 }}
          tickFormatter={(v) => formatNumber(v, decimals)}
          width={70}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#1e2130",
            border: "1px solid #4a5568",
            borderRadius: "8px",
            color: "#e2e8f0",
          }}
          formatter={(value: number) => [formatNumber(value, decimals), "終値"]}
          labelStyle={{ color: "#a0aec0" }}
        />
        <Area
          type="monotone"
          dataKey="close"
          stroke={color}
          strokeWidth={2}
          fill={`url(#grad-${color})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
