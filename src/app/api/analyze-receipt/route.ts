import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { imageBase64, mediaType } = await request.json();

    if (!imageBase64 || !mediaType) {
      return NextResponse.json(
        { error: "이미지 데이터가 필요합니다." },
        { status: 400 }
      );
    }

    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: `이 영수증 이미지를 분석하여 다음 정보를 JSON 형식으로 추출해주세요. 한국어로 응답해주세요.

응답 형식 (JSON만 반환, 다른 텍스트 없이):
{
  "businessName": "업체명",
  "date": "날짜 (YYYY-MM-DD 형식, 없으면 null)",
  "time": "시간 (HH:MM 형식, 없으면 null)",
  "items": [
    {"name": "상품명", "quantity": 수량, "price": 가격}
  ],
  "subtotal": 소계(숫자, 없으면 null),
  "tax": 세금(숫자, 없으면 null),
  "total": 총액(숫자),
  "paymentMethod": "결제 수단 (없으면 null)",
  "receiptNumber": "영수증 번호 (없으면 null)",
  "address": "주소 (없으면 null)",
  "phone": "전화번호 (없으면 null)"
}

숫자는 쉼표 없이 순수 숫자만 입력하세요. 정보를 찾을 수 없으면 null로 표시하세요.`,
            },
          ],
        },
      ],
    });

    const textContent = response.content.find((b) => b.type === "text");
    if (!textContent || textContent.type !== "text") {
      throw new Error("응답을 받지 못했습니다.");
    }

    // Extract JSON from response
    const text = textContent.text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("영수증 데이터를 파싱할 수 없습니다.");
    }

    const receiptData = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ success: true, data: receiptData });
  } catch (error) {
    console.error("Receipt analysis error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "영수증 분석 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}
