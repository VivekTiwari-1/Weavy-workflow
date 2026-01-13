import { NextRequest, NextResponse } from "next/server";
import { generateContent } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { model, systemPrompt, userMessage, images } = body;

    // Validate required fields
    if (!userMessage) {
      return NextResponse.json(
        { error: "User message is required" },
        { status: 400 }
      );
    }

    if (!model) {
      return NextResponse.json({ error: "Model is required" }, { status: 400 });
    }

    // Generate content using Gemini
    const text = await generateContent({
      model,
      systemPrompt,
      userMessage,
      images,
    });

    return NextResponse.json({ text });
  } catch (error) {
    console.error("LLM execution error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to execute LLM",
      },
      { status: 500 }
    );
  }
}
