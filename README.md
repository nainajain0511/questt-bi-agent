# Questt BI Agent 🤖

An enterprise-grade AI Business Intelligence agent built with Claude AI. Upload any CSV and 3 AI agents run in sequence to parse, analyse, and report on your data — outputting live charts, key metrics, an executive summary, and a Q&A chat interface.

## What it does

**3-agent pipeline:**
1. **Agent 1 — Data Parser**: Understands your CSV structure, column types, and data shape
2. **Agent 2 — Analyst**: Finds key metrics, trends, anomalies, and generates chart configurations  
3. **Agent 3 — Reporter**: Writes an executive summary and strategic recommendations

**Output:**
- Live bar/line/pie charts from your data
- Key metric cards with trend indicators
- Executive report (McKinsey-style)
- Floating Q&A chat to ask follow-up questions

## Tech Stack

- **Next.js 14** — Frontend + API routes
- **Claude API (claude-sonnet-4)** — All 3 agents
- **Recharts** — Data visualisation
- **TypeScript** — Type safety
- **Vercel** — Deployment

---

## 📁 Project Structure

```
questt-bi-agent/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main upload + pipeline page
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Design system & styles
│   │   └── api/
│   │       ├── analyze/route.ts  # 3-agent pipeline API
│   │       └── chat/route.ts     # Q&A chat API
│   └── components/
│       ├── Dashboard.tsx         # Charts + report display
│       └── ChatPanel.tsx         # Floating chat widget
├── public/
│   └── sample-data.csv           # Test dataset
├── .env.local.example
└── package.json
```

---

