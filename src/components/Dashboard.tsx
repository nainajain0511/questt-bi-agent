'use client'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Minus, RotateCcw, Zap } from 'lucide-react'

const COLORS = ['#7c6ffd', '#14b8a6', '#f59e0b', '#ef4444', '#22c55e', '#a78bfa']

interface KeyMetric { label: string; value: string; trend: 'up' | 'down' | 'neutral'; change?: string }
interface ChartConfig { type: string; title: string; dataKey: string; categoryKey: string; data: Record<string, unknown>[] }
interface AnalysisResult {
  parsedData: { headers: string[]; rowCount: number; summary: string; rows: Record<string, string>[] }
  insights: { keyMetrics: KeyMetric[]; findings: string[]; anomalies: string[]; chartConfigs: ChartConfig[] }
  report: { headline: string; executiveSummary: string; recommendations: string[] }
}

export default function Dashboard({ result, fileName, onReset }: { result: AnalysisResult; fileName: string; onReset: () => void }) {
  const { parsedData, insights, report } = result

  return (
    <div style={{ paddingTop: 72, paddingBottom: 80, maxWidth: 1100, margin: '0 auto', padding: '72px 24px 80px' }}>

      {/* Header bar */}
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', paddingTop: 16 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 4 }}>{report.headline}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, fontFamily: 'DM Mono' }}>{fileName} · {parsedData.rowCount} rows · {parsedData.headers.length} columns</p>
        </div>
        <button onClick={onReset} style={{ background: 'none', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '8px 14px', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <RotateCcw size={13} /> New analysis
        </button>
      </div>

      {/* Key Metrics */}
      <div className="fade-up fade-up-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 24 }}>
        {insights.keyMetrics?.map((m, i) => (
          <MetricCard key={i} metric={m} />
        ))}
      </div>

      {/* Charts */}
      <div className="fade-up fade-up-2" style={{ display: 'grid', gridTemplateColumns: insights.chartConfigs?.length === 1 ? '1fr' : 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16, marginBottom: 24 }}>
        {insights.chartConfigs?.map((cfg, i) => (
          <ChartCard key={i} config={cfg} />
        ))}
      </div>

      {/* Report + Findings side by side */}
      <div className="fade-up fade-up-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Executive summary */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
            <Zap size={14} color="var(--accent)" />
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Executive Summary</span>
          </div>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: 14 }}>{report.executiveSummary}</p>
        </div>

        {/* Findings */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>Key Findings</p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {insights.findings?.map((f, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 600, flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations + Anomalies */}
      <div className="fade-up fade-up-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>Recommendations</p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {report.recommendations?.map((r, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--green)', flexShrink: 0 }}>→</span> {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>Anomalies & Outliers</p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {insights.anomalies?.map((a, i) => (
              <li key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <span style={{ color: 'var(--amber)', flexShrink: 0 }}>!</span> {a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function MetricCard({ metric }: { metric: KeyMetric }) {
  const Icon = metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus
  const color = metric.trend === 'up' ? 'var(--green)' : metric.trend === 'down' ? 'var(--red)' : 'var(--text-muted)'
  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{metric.label}</p>
      <p style={{ fontSize: 24, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 6 }}>{metric.value}</p>
      {metric.change && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Icon size={12} color={color} />
          <span style={{ fontSize: 12, color }}>{metric.change}</span>
        </div>
      )}
    </div>
  )
}

function ChartCard({ config }: { config: ChartConfig }) {
  const { type, title, data, dataKey, categoryKey } = config
  if (!data?.length || !dataKey || !categoryKey) return null

  const fmt = (v: unknown) => typeof v === 'number' ? v.toLocaleString() : String(v)

  return (
    <div className="card" style={{ padding: '1.5rem' }}>
      <p style={{ fontSize: 13, fontWeight: 500, marginBottom: '1.25rem', color: 'var(--text)' }}>{title}</p>
      <ResponsiveContainer width="100%" height={220}>
        {type === 'line' ? (
          <LineChart data={data}>
            <XAxis dataKey={categoryKey} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
            <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
            <Line type="monotone" dataKey={dataKey} stroke="#7c6ffd" strokeWidth={2} dot={false} />
          </LineChart>
        ) : type === 'pie' ? (
          <PieChart>
            <Pie data={data} dataKey={dataKey} nameKey={categoryKey} cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
          </PieChart>
        ) : (
          <BarChart data={data} barSize={28}>
            <XAxis dataKey={categoryKey} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={fmt} />
            <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey={dataKey} fill="#7c6ffd" radius={[4, 4, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}
