import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();

    const prompt = `You are an expert venture capital analyst and startup advisor. Generate a compelling, investor-ready One-Pager for:

Company: ${inputs.company_name || "Not specified"}
Tagline: ${inputs.tagline || "Not specified"}
Problem: ${inputs.problem || "Not specified"}
Solution: ${inputs.solution || "Not specified"}
Market Opportunity: ${inputs.market_opportunity || "Not specified"}
Business Model: ${inputs.business_model || "Not specified"}
Team: ${inputs.team_background || "Not specified"}
Funding Stage: ${inputs.funding_stage || "Not specified"}
Funding Amount: ${inputs.funding_amount || "Not specified"}
Use of Funds: ${inputs.use_of_funds || "Not specified"}

Please generate a polished investor one-pager with ALL of the following sections:

1. THE OPPORTUNITY — Problem statement and market context (why now?)
2. THE SOLUTION — What the company does and how it works
3. BUSINESS MODEL — How the company makes money
4. MARKET SIZE — TAM/SAM/SOM if available
5. TRACTION — Key metrics (even if early stage, describe what would be impressive)
6. COMPETITIVE LANDSCAPE — How this company wins vs incumbents
7. THE TEAM — Why this team is uniquely positioned to win
8. FINANCIALS / UNIT ECONOMICS — Key metrics if available
9. THE ASK — How much being raised, use of funds, what it unlocks
10. VISION — Where this company is headed in 5 years

Format this as a professional one-page investor summary. Use compelling language. Be specific — avoid generic platitudes.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 3000 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `API error: ${response.status} - ${err}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No output generated." });
  } catch (err: unknown) {
    console.error("Investor one-pager error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
