'use client'
import { useState, useRef, useCallback } from 'react'
import { Upload, Zap, BarChart2, FileText, MessageSquare, ChevronRight } from 'lucide-react'
import Dashboard from '@/components/Dashboard'
import ChatPanel from '@/components/ChatPanel'

type Stage = 'idle' | 'parsing' | 'analyzing' | 'reporting' | 'done' | 'error'

interface AnalysisResult {
  parsedData: { headers: string[]; rows: Record<string, string>[]; rowCount: number; summary: string }
  insights: { keyMetrics: Array<{ label: string; value: string; trend: 'up' | 'down' | 'neutral'; change?: string }>; findings: string[]; anomalies: string[]; chartConfigs: Array<{ type: string; title: string; dataKey: string; categoryKey: string; data: Record<string, unknown>[] }> }
  report: { headline: string; executiveSummary: string; recommendations: string[] }
}

const STAGES = [
  { id: 'parsing',   icon: FileText,     label: 'Agent 1',  sub: 'Parsing & understanding data' },
  { id: 'analyzing', icon: BarChart2,    label: 'Agent 2',  sub: 'Finding insights & patterns' },
  { id: 'reporting', icon: Zap,          label: 'Agent 3',  sub: 'Writing report & charts' },
]

export default function Home() {
  const [stage, setStage] = useState<Stage>('idle')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [fileName, setFileName] = useState('')
  const [csvText, setCsvText] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.csv')) { setError('Please upload a CSV file.'); return }
    setFileName(file.name)
    setError('')
    const text = await file.text()
    setCsvText(text)
    runPipeline(text)
  }, [])

  const runPipeline = async (csv: string) => {
    setStage('parsing')
    setResult(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csv }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()

      // Simulate seeing each agent stage
      setStage('analyzing')
      await new Promise(r => setTimeout(r, 800))
      setStage('reporting')
      await new Promise(r => setTimeout(r, 600))
      setStage('done')
      setResult(data)
    } catch (e: unknown) {
      setStage('error')
      setError(e instanceof Error ? e.message : 'Something went wrong')
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const currentStageIdx = STAGES.findIndex(s => s.id === stage)

  if (stage === 'done' && result) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Header />
        <Dashboard result={result} fileName={fileName} onReset={() => { setStage('idle'); setResult(null); setFileName(''); setCsvText('') }} />
        <ChatPanel csvText={csvText} report={result.report} />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <Header />

      <div style={{ width: '100%', maxWidth: 600, marginTop: '3rem' }}>

        {/* Upload zone */}
        {stage === 'idle' && (
          <div className="fade-up">
            <div
              className="card"
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
              style={{
                border: dragOver ? '1px solid var(--accent)' : '1px dashed var(--border-strong)',
                background: dragOver ? 'var(--accent-dim)' : 'var(--bg-card)',
                borderRadius: 16,
                padding: '3rem 2rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <Upload size={24} color="var(--accent)" />
              </div>
              <p style={{ fontSize: 16, fontWeight: 500, color: 'var(--text)', marginBottom: 6 }}>Drop your CSV file here</p>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>or click to browse — sales, finance, operations, any data</p>
              <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f) }} />
            </div>

            {error && <p style={{ color: 'var(--red)', marginTop: 12, textAlign: 'center', fontSize: 13 }}>{error}</p>}

            {/* Sample data hint */}
            <p style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: 12, marginTop: 20 }}>
              No CSV? Try a sample: sales by region, monthly revenue, product performance
            </p>
          </div>
        )}

        {/* Pipeline progress */}
        {['parsing', 'analyzing', 'reporting'].includes(stage) && (
          <div className="card fade-up" style={{ padding: '2.5rem 2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2rem' }}>
              <div className="dot" style={{ background: 'var(--accent)' }} />
              <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 500 }}>Agents running…</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {STAGES.map((s, i) => {
                const Icon = s.icon
                const done = i < currentStageIdx
                const active = i === currentStageIdx
                return (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 10, background: active ? 'var(--accent-dim)' : done ? 'rgba(34,197,94,0.06)' : 'var(--bg-elevated)', border: `1px solid ${active ? 'var(--accent-glow)' : done ? 'rgba(34,197,94,0.15)' : 'var(--border)'}`, transition: 'all 0.3s' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: active ? 'var(--accent)' : done ? 'rgba(34,197,94,0.2)' : 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {active ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <Icon size={16} color={done ? 'var(--green)' : 'var(--text-muted)'} />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 500, color: active ? 'var(--accent)' : done ? 'var(--green)' : 'var(--text-muted)' }}>{s.label}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>{s.sub}</p>
                    </div>
                    {done && <span style={{ fontSize: 12, color: 'var(--green)' }}>✓ done</span>}
                    {active && <ChevronRight size={14} color="var(--accent)" />}
                  </div>
                )
              })}
            </div>

            <p style={{ color: 'var(--text-dim)', fontSize: 12, textAlign: 'center', marginTop: 20 }}>
              Analysing <span style={{ color: 'var(--text-muted)', fontFamily: 'DM Mono' }}>{fileName}</span>
            </p>
          </div>
        )}

        {stage === 'error' && (
          <div className="card fade-up" style={{ padding: '2rem', textAlign: 'center', borderColor: 'rgba(239,68,68,0.3)' }}>
            <p style={{ color: 'var(--red)', marginBottom: 12 }}>{error || 'Analysis failed.'}</p>
            <button className="btn-primary" style={{ background: 'var(--red)' }} onClick={() => setStage('idle')}>Try again</button>
          </div>
        )}
      </div>
    </div>
  )
}

function Header() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, padding: '0 2rem', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', background: 'rgba(9,9,11,0.85)', backdropFilter: 'blur(12px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap size={14} color="white" fill="white" />
        </div>
        <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>Questt</span>
        <span style={{ color: 'var(--text-dim)', fontSize: 13 }}>/ BI Agent</span>
      </div>
      <span className="tag tag-purple">
        <span className="dot" style={{ background: 'var(--accent)', width: 5, height: 5 }} />
        3-agent pipeline
      </span>
    </div>
  )
}
