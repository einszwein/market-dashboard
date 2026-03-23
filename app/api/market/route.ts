import { NextRequest, NextResponse } from "next/server";

const ALPHA_VANTAGE_KEY = process.env.ALPHA_VANTAGE_API_KEY || "demo";
const BASE_URL = "https://www.alphavantage.co/query";

// デモ用フォールバックデータ
function generateDemoData(symbol: string) {
  const base = symbol === "USDJPY" ? 149.5 : symbol === "EURUSD" ? 1.085 : 180;
  const now = Date.now();
  return Array.from({ length: 30 }, (_, i) => ({
    date: new Date(now - (29 - i) * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    close: +(base + (Math.random() - 0.5) * base * 0.05).toFixed(3),
    open: +(base + (Math.random() - 0.5) * base * 0.05).toFixed(3),
    high: +(base + Math.random() * base * 0.03).toFixed(3),
    low: +(base - Math.random() * base * 0.03).toFixed(3),
    volume: Math.floor(Math.random() * 10000000),
  }));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol") || "IBM";
  const type = searchParams.get("type") || "stock"; // stock | forex

  try {
    let url: string;
    if (type === "forex") {
      const [from, to] = symbol.split("/");
      url = `${BASE_URL}?function=FX_DAILY&from_symbol=${from}&to_symbol=${to}&apikey=${ALPHA_VANTAGE_KEY}`;
    } else {
      url = `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${ALPHA_VANTAGE_KEY}`;
    }

    const res = await fetch(url, { next: { revalidate: 300 } });
    const json = await res.json();

    // レート制限やエラー時はデモデータを返す
    if (json["Note"] || json["Information"] || json["Error Message"]) {
      return NextResponse.json({
        symbol,
        data: generateDemoData(symbol),
        isDemo: true,
      });
    }

    // Alpha Vantage レスポンスをパース
    const timeSeriesKey = type === "forex"
      ? "Time Series FX (Daily)"
      : "Time Series (Daily)";
    const timeSeries = json[timeSeriesKey];

    if (!timeSeries) {
      return NextResponse.json({
        symbol,
        data: generateDemoData(symbol),
        isDemo: true,
      });
    }

    const data = Object.entries(timeSeries)
      .slice(0, 30)
      .reverse()
      .map(([date, values]: [string, unknown]) => {
        const v = values as Record<string, string>;
        return {
          date,
          open: parseFloat(v["1. open"]),
          high: parseFloat(v["2. high"]),
          low: parseFloat(v["3. low"]),
          close: parseFloat(v["4. close"]),
          volume: type === "forex" ? 0 : parseInt(v["5. volume"] || "0"),
        };
      });

    return NextResponse.json({ symbol, data, isDemo: false });
  } catch {
    return NextResponse.json({
      symbol,
      data: generateDemoData(symbol),
      isDemo: true,
    });
  }
}
