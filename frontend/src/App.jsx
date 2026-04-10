import { useState, useEffect, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import './index.css'

const API_BASE = 'http://localhost:3000'

// ── Icons ────────────────────────────────────────────────
const IconRefresh = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"></polyline>
    <polyline points="1 20 1 14 7 14"></polyline>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
  </svg>
)

const IconArrow = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
)

// ── Helpers ──────────────────────────────────────────────
function formatDate(dateStr) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function getPreview(content) {
  const lines = content.split('\n').filter(l => l.trim() && !l.startsWith('#') && !l.startsWith('>') && !l.startsWith('---'))
  return lines.slice(0, 3).join(' ').slice(0, 300)
}

function getTitle(article) {
  const h1 = article.content.split('\n').find(l => l.startsWith('# '))
  return h1 ? h1.replace('# ', '') : article.title
}

// ── Skeleton Loader ──────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton-line short" />
      <div className="skeleton-line medium" />
      <div className="skeleton-line" />
      <div className="skeleton-line" />
    </div>
  )
}

// ── Article Modal ────────────────────────────────────────
function ArticleModal({ article, onClose }) {
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="modal-overlay" id="article-modal-overlay" onClick={e => e.target.id === 'article-modal-overlay' && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{getTitle(article)}</h2>
          <button id="btn-close-modal" className="btn-close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">
          <div className="markdown-content">
            <ReactMarkdown>{article.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Article Card ─────────────────────────────────────────
function ArticleCard({ article, onClick }) {
  const title = getTitle(article)
  const preview = getPreview(article.content)

  return (
    <div className="article-card" onClick={onClick} id={`card-${article.id}`}>
      <div className="article-card-header">
        <div className="article-card-meta">
          <span className="tag">🤖 AI Generated</span>
          <span className="date-text">{formatDate(article.createdAt)}</span>
        </div>
      </div>
      <div className="article-card-title">{title}</div>
      <div className="article-card-preview">{preview}...</div>
      <div className="article-card-footer">
        <span className="read-more">Read Article <IconArrow /></span>
        <span className="ai-badge">⚡ Gemini AI + Firecrawl</span>
      </div>
    </div>
  )
}

// ── Sidebar ──────────────────────────────────────────────
function Sidebar({ status, articleCount }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🌴</div>
        <div className="logo-text">
          <h1>Bali AI Agent</h1>
          <span>Content Dashboard</span>
        </div>
      </div>

      <div className="status-card">
        <h3>Agent Status</h3>
        <div className="status-row">
          <span className="status-label">Status</span>
          {status?.isRunning
            ? <span className="badge running"><span className="pulse" />Running</span>
            : <span className="badge idle">Idle</span>
          }
        </div>
        <div className="status-row">
          <span className="status-label">Total Articles</span>
          <span className="article-count">{articleCount}</span>
        </div>
        <div className="status-row">
          <span className="status-label">Last Run</span>
          <span className="status-value" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
            {status?.lastRun ? formatDate(status.lastRun) : '—'}
          </span>
        </div>
        <div className="status-row">
          <span className="status-label">Schedule</span>
          <span className="status-value" style={{ fontSize: '11px', color: 'var(--accent)' }}>Every 2 Hours</span>
        </div>
      </div>

      <div className="status-card">
        <h3>Powered By</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {['🔍 Firecrawl – Hotel Scraper', '🧠 Gemini 3 Flash – Writer', '⏱ node-cron – Scheduler', '⚡ Express.js – API Server'].map(t => (
            <div key={t} style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t}</div>
          ))}
        </div>
      </div>
    </aside>
  )
}

// ── App ──────────────────────────────────────────────────
export default function App() {
  const [articles, setArticles] = useState([])
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedArticle, setSelectedArticle] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true)
    setError(null)
    try {
      const [articlesRes, statusRes] = await Promise.all([
        fetch(`${API_BASE}/api/articles`),
        fetch(`${API_BASE}/api/status`),
      ])
      if (!articlesRes.ok) throw new Error(`Server returned ${articlesRes.status}`)
      setArticles(await articlesRes.json())
      setStatus(await statusRes.json())
    } catch (err) {
      setError(err.message || 'Failed to connect to agent. Is it running?')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => fetchData(), 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  return (
    <div className="app-wrapper">
      <Sidebar status={status} articleCount={articles.length} />

      <main className="main-content">
        <div className="page-header">
          <h2>AI-Generated<br />Hotel Content Feed</h2>
          <p>Articles auto-generated every 2 hours from live Bali hotel data.</p>
          <button
            id="btn-refresh-articles"
            className={`btn-refresh ${refreshing ? 'spinning' : ''}`}
            onClick={() => fetchData(true)}
          >
            <IconRefresh /> {refreshing ? 'Refreshing...' : 'Refresh Feed'}
          </button>
        </div>

        {loading && (
          <div className="loading-grid">
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>
        )}

        {error && !loading && (
          <div className="error-box">
            <h3>⚠️ Cannot connect to Agent</h3>
            <p>{error}</p>
            <p style={{ marginTop: '8px' }}>Make sure the agent is running: <code style={{ color: 'var(--accent)' }}>npm run dev</code> in the root folder.</p>
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <div className="empty-state">
            <div className="emoji">📭</div>
            <h3>No Articles Yet</h3>
            <p>The AI agent hasn't generated any articles. Run the agent and wait for the first workflow to complete.</p>
          </div>
        )}

        {!loading && !error && articles.length > 0 && (
          <div className="articles-feed">
            {articles.map(article => (
              <ArticleCard
                key={article.id}
                article={article}
                onClick={() => setSelectedArticle(article)}
              />
            ))}
          </div>
        )}
      </main>

      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </div>
  )
}
