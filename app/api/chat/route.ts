import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  const { messages, marketContext } = await req.json();

  const systemPrompt = `あなたは金融市場の専門アナリストです。
株価・為替データを分析し、日本語で分かりやすく解説してください。
具体的な数値を使いながら、トレンド・変動要因・注目点を説明します。
投資アドバイスではなく、データの客観的な分析に留めてください。

現在のダッシュボードに表示されている市場データ:
${JSON.stringify(marketContext, null, 2)}`;

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages,
    });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type");
    }

    return NextResponse.json({ message: content.text });
  } catch (error) {
    console.error("Claude API error:", error);
    return NextResponse.json(
      { error: "AIとの通信に失敗しました。APIキーを確認してください。" },
      { status: 500 }
    );
  }
}
