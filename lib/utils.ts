import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, decimals = 2): string {
  return value.toLocaleString("ja-JP", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function calcChange(data: { close: number }[]): {
  change: number;
  changePercent: number;
} {
  if (data.length < 2) return { change: 0, changePercent: 0 };
  const latest = data[data.length - 1].close;
  const prev = data[data.length - 2].close;
  const change = latest - prev;
  const changePercent = (change / prev) * 100;
  return { change, changePercent };
}
