import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

async function callGroq(systemPrompt: string, userMessage: string): Promise<string> {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    max_tokens: 2000,
    temperature: 0.3,
  })
  return response.choices[0]?.message?.content || ''
}

function safeJSON(text: string) {
  const match = text.match(/```json\s*([\s\S]*?)```/) || text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
  try { return JSON.parse(match ? match[1] || match[0] : text) } catch { return null }
}

export async function POST(req: NextRequest) {
  try {
    const { csv } = await req.json()
    if (!csv || csv.length > 200000) return NextResponse.json({ error: 'CSV too large or missing' }, { status: 400 })

    // ── AGENT 1: Parse & understand the data ─────────────────────────────
    const agent1Raw = await callGroq(
      `You are a data parsing agent. Analyse the CSV and return ONLY valid JSON (no markdown) with this shape:
{"headers":["col1","col2",...],"rows":[{"col1":"val",...}],"rowCount":123,"summary":"One sentence describing what this dataset contains."}
Include up to 50 rows. Return ONLY the JSON object, no explanation.`,
      `Parse this CSV:\n\n${csv.slice(0, 80000)}`
    )

    const parsedData = safeJSON(agent1Raw)
    if (!parsedData) return NextResponse.json({ error: 'Agent 1 failed to parse data.' }, { status: 500 })

    // ── AGENT 2: Analyse & find insights ─────────────────────────────────
    const agent2Raw = await callGroq(
      `You are a senior business intelligence analyst. Analyse the dataset and return ONLY valid JSON:
{"keyMetrics":[{"label":"Total Revenue","value":"$1.2M","trend":"up","change":"+12%"}],"findings":["finding1","finding2","finding3","finding4"],"anomalies":["anomaly1","anomaly2"],"chartConfigs":[{"type":"bar","title":"Chart title","dataKey":"numeric_col","categoryKey":"category_col","data":[{"category_col":"A","numeric_col":100}]}]}
Rules: trend must be "up","down", or "neutral". chartConfigs: 2-3 charts, type must be "bar","line", or "pie". Use real column names and real data values from the dataset. Return ONLY the JSON object.`,
      `Summary: ${parsedData.summary}\nHeaders: ${parsedData.headers.join(', ')}\nRows: ${parsedData.rowCount}\nSample:\n${JSON.stringify(parsedData.rows.slice(0, 20), null, 2)}`
    )

    const insights = safeJSON(agent2Raw)
    if (!insights) return NextResponse.json({ error: 'Agent 2 failed to generate insights.' }, { status: 500 })

    // ── AGENT 3: Write the executive report ──────────────────────────────
    const agent3Raw = await callGroq(
      `You are an executive report writing agent. Return ONLY valid JSON:
{"headline":"Short punchy headline max 10 words","executiveSummary":"3-4 sentence summary for a senior stakeholder.","recommendations":["rec1","rec2","rec3"]}
Be specific, use numbers from the data, sound like McKinsey. Return ONLY the JSON object.`,
      `Dataset: ${parsedData.summary}\nFindings: ${insights.findings?.join('; ')}\nMetrics: ${JSON.stringify(insights.keyMetrics)}\nAnomalies: ${insights.anomalies?.join('; ')}`
    )

    const report = safeJSON(agent3Raw)
    if (!report) return NextResponse.json({ error: 'Agent 3 failed to write report.' }, { status: 500 })

    return NextResponse.json({ parsedData, insights, report })

  } catch (e: unknown) {
    console.error(e)
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Internal error' }, { status: 500 })
  }
}
