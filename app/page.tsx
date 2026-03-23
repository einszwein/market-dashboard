"use client";

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, BarChart3 } from "lucide-react";
import MarketCard from "@/components/MarketCard";
import ChatPanel from "@/components/ChatPanel";
import { calcChange } from "@/lib/utils";

interface DataPoint {
  date: string;
  close: number;
  open: number;
  high: number;
  low: number;
  volume: number;
}

interface MarketData {
  symbol: string;
  data: DataPoint[];
  isDemo: boolean;
}

const MARKETS = [
  { symbol: "7203.T", label: "トヨタ自動車", type: "stock", color: "#6366f1", decimals: 0, unit: "円" },
  { symbol: "9984.T", label: "ソフトバンクG", type: "stock", color: "#8b5cf6", decimals: 0, unit: "円" },
  { symbol: "USD/JPY", label: "ドル円", type: "forex", color: "#06b6d4", decimals: 3, unit: "" },
  { symbol: "EUR/USD", label: "ユーロドル", type: "forex", color: "#10b981", decimals: 4, unit: "" },
];

export default function Home() {
  const [marketData, setMarketData] = useState<Record<string, MarketData>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchMarket = useCallback(async (symbol: string, type: string) => {
    setLoading((prev) => ({ ...prev, [symbol]: true }));
    try {
      const res = await fetch(
        `/api/market?symbol=${encodeURIComponent(symbol)}&type=${type}`
      );
      const data: MarketData = await res.json();
      setMarketData((prev) => ({ ...prev, [symbol]: data }));
    } catch {
      console.error(`Failed to fetch ${symbol}`);
    } finally {
      setLoading((prev) => ({ ...prev, [symbol]: false }));
    }
  }, []);

  const fetchAll = useCallback(() => {
    MARKETS.forEach((m) => fetchMarket(m.symbol, m.type));
    setLastUpdated(new Date());
  }, [fetchMarket]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // AIに渡すコンテキスト
  const marketContext = Object.fromEntries(
    MARKETS.map((m) => {
      const d = marketData[m.symbol];
      const latest = d?.data?.length > 0 ? d.data[d.data.length - 1].close : 0;
      const { change, changePercent } = d?.data ? calcChange(d.data) : { change: 0, changePercent: 0 };
      return [
        m.symbol,
        { symbol: m.symbol, label: m.label, latest, change, changePercent },
      ];
    })
  );

  return (
    <div className="min-h-screen bg-[#0f1117] p-4 lg:p-6">
      {/* ヘッダー */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Market Dashboard</h1>
            <p className="text-xs text-gray-400">株価 & 為替 + AI分析</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {lastUpdated && (
            <p className="text-xs text-gray-500 hidden sm:block">
              更新: {lastUpdated.toLocaleTimeString("ja-JP")}
            </p>
          )}
          <button
            onClick={fetchAll}
            className="flex items-center gap-2 px-3 py-2 bg-[#1e2130] hover:bg-[#2d3748] border border-[#4a5568] rounded-lg text-sm text-gray-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            更新
          </button>
        </div>
      </header>

      {/* メインコンテンツ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* 左: マーケットカード (2カラム) */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MARKETS.map((m) => (
            <MarketCard
              key={m.symbol}
              symbol={m.symbol}
              label={m.label}
              data={marketData[m.symbol]?.data || []}
              isLoading={loading[m.symbol] ?? true}
              isDemo={marketData[m.symbol]?.isDemo ?? false}
              color={m.color}
              decimals={m.decimals}
              unit={m.unit}
            />
          ))}
        </div>

        {/* 右: AIチャット */}
        <div className="lg:col-span-1" style={{ minHeight: "600px" }}>
          <ChatPanel marketContext={marketContext} />
        </div>
      </div>
    </div>
  );
}
