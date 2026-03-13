import Anthropic from '@anthropic-ai/sdk';
import { ReportSection } from '@/types/report';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateResearchReport(
  employeeName: string,
  department: string,
  position: string,
  keywords: string[]
): Promise<{ sections: ReportSection[]; overallSummary: string }> {
  const keywordList = keywords.join(', ');

  const prompt = `당신은 전문 비즈니스 리서치 어시스턴트입니다.
다음 직원의 업무 키워드에 대한 심층 리서치 보고서를 작성해주세요.

직원 정보:
- 이름: ${employeeName}
- 부서: ${department}
- 직책: ${position}
- 담당 키워드: ${keywordList}

각 키워드에 대해 다음 내용을 포함한 JSON 형식으로 작성해주세요:
1. 최근 동향 및 트렌드 요약
2. 핵심 포인트 (3-5개)
3. 업계 트렌드 (2-3개)
4. 업무 적용 추천사항 (2-3개)

반드시 아래 JSON 형식으로만 응답하세요 (마크다운 코드블록 없이):
{
  "overallSummary": "전체 요약 (2-3문장)",
  "sections": [
    {
      "keyword": "키워드명",
      "summary": "해당 키워드 요약 (2-3문장)",
      "keyPoints": ["핵심포인트1", "핵심포인트2", "핵심포인트3"],
      "trends": ["트렌드1", "트렌드2"],
      "recommendations": ["추천사항1", "추천사항2"]
    }
  ]
}`;

  const message = await client.messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  let jsonText = content.text.trim();
  // Strip markdown code block if present
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim();
  }

  const parsed = JSON.parse(jsonText) as {
    overallSummary: string;
    sections: ReportSection[];
  };

  return parsed;
}
