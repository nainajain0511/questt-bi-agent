import { NextRequest, NextResponse } from 'next/server'
import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { messages, csvContext, reportContext } = await req.json()

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 500,
      temperature: 0.5,
      messages: [
        {
          role: 'system',
          content: `You are a business intelligence assistant for Questt AI. You have analysed a dataset and produced a report. Answer user questions concisely using numbers where possible. Keep answers under 150 words.
Dataset context: ${csvContext?.slice(0, 3000) || 'Not provided'}
Report: ${JSON.stringify(reportContext) || 'Not provided'}`,
        },
        ...messages.map((m: { role: string; content: string }) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    })

    const reply = response.choices[0]?.message?.content || 'Sorry, I could not process that.'
    return NextResponse.json({ reply })

  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Chat error' }, { status: 500 })
  }
}
