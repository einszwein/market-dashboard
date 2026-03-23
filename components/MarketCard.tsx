"use client";

import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import PriceChart from "./PriceChart";
import { formatNumber, calcChange } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DataPoint {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
}

interface MarketCardProps {
  symbol: string;
  label: string;
  data: DataPoint[];
  isLoading: boolean;
  isDemo: boolean;
  color?: string;
  decimals?: number;
  unit?: string;
}

export default function MarketCard({
  symbol,
  label,
  data,
  isLoading,
  isDemo,
  color = "#6366f1",
  decimals = 2,
  unit = "",
}: MarketCardProps) {
  const latest = data.length > 0 ? data[data.length - 1].close : 0;
  const { change, changePercent } = calcChange(data);
  const isUp = change >= 0;

  return (
    <div className="bg-[#1e2130] rounded-xl p-4 border border-[#2d3748]">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-xs text-gray-400 font-medium">{symbol}</p>
          <p className="text-sm text-gray-300">{label}</p>
        </div>
        <div className="text-right">
          {isLoading ? (
            <RefreshCw className="w-5 h-5 text-gray-500 animate-spin" />
          ) : (
            <>
              <p className="text-xl font-bold text-white">
                {formatNumber(latest, decimals)}
                {unit && <span className="text-sm ml-1 text-gray-400">{unit}</span>}
              </p>
              <div
                className={cn(
                  "flex items-center justify-end gap-1 text-sm font-medium",
                  isUp ? "text-emerald-400" : "text-red-400"
                )}
              >
                {isUp ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {isUp ? "+" : ""}
                {formatNumber(change, decimals)} ({isUp ? "+" : ""}
                {formatNumber(changePercent, 2)}%)
              </div>
            </>
          )}
        </div>
      </div>

      {isDemo && (
        <p className="text-xs text-yellow-500 mb-2">
          ※ デモデータ表示中（APIキー設定で実データに切替）
        </p>
      )}

      {!isLoading && data.length > 0 && (
        <PriceChart data={data} color={color} decimals={decimals} />
      )}

      {isLoading && (
        <div className="h-[200px] flex items-center justify-center">
          <RefreshCw className="w-8 h-8 text-gray-500 animate-spin" />
        </div>
      )}
    </div>
  );
}
