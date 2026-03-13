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

## 🚀 Setup (5 minutes)

### Step 1 — Get your Anthropic API key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up / log in
3. Go to **API Keys** → **Create Key**
4. Copy the key (starts with `sk-ant-...`)

### Step 2 — Install Node.js (if not already)
Download from [nodejs.org](https://nodejs.org) (LTS version)

### Step 3 — Set up the project

```bash
# Navigate into project folder
cd questt-bi-agent

# Install dependencies
npm install

# Create your environment file
cp .env.local.example .env.local
```

Now open `.env.local` and replace `your_api_key_here` with your actual Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxx
```

### Step 4 — Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — upload the `public/sample-data.csv` to test!

---

## 🌐 Deploy to Vercel (get a live link)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Questt BI Agent"
```

Create a new repo on [github.com](https://github.com/new), then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/questt-bi-agent.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **Add New Project**
3. Import your GitHub repo
4. Under **Environment Variables**, add:
   - Key: `ANTHROPIC_API_KEY`
   - Value: your API key (`sk-ant-...`)
5. Click **Deploy**

That's it — you'll get a live URL like `https://questt-bi-agent.vercel.app`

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

## 🧪 Testing

Use the included `public/sample-data.csv` (retail sales data across 4 regions, 6 months) to test the full pipeline.

You can also try any real CSV — sales reports, financial data, survey results, inventory, etc.
