'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import ContentCard from '@/components/dashboard/ContentCard'

interface Content {
  id: string
  prompt: string
  platform: string
  contentJson: Record<string, unknown>
  status: string
  scheduledAt: string | null
  createdAt: string
}

interface User {
  id: string
  email: string
}

const PLATFORMS = ['instagram', 'youtube', 'facebook']

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [prompt, setPrompt] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [content, setContent] = useState<Content[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [filter, setFilter] = useState<string>('all')
  const router = useRouter()

  useEffect(() => {
    checkAuth()
    fetchContent()
    const interval = setInterval(() => {
      fetch('/api/worker').then(() => {}).catch(() => {})
    }, 60000)
    return () => clearInterval(interval)
  }, [])

  const checkAuth = async () => {
    const res = await fetch('/api/me')
    if (!res.ok) {
      router.push('/login')
      return
    }
    const data = await res.json()
    setUser(data.user)
    setLoading(false)
  }

  const fetchContent = async () => {
    const params = new URLSearchParams()
    if (filter !== 'all') params.set('status', filter)
    const res = await fetch(`/api/content?${params}`)
    const data = await res.json()
    setContent(data.content || [])
  }

  const handleGenerate = async () => {
    if (!prompt.trim() || selectedPlatforms.length === 0) {
      alert('Please enter a prompt and select at least one platform')
      return
    }

    setGenerating(true)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, platforms: selectedPlatforms })
      })

      if (res.ok) {
        setPrompt('')
        setSelectedPlatforms([])
        fetchContent()
      } else {
        const data = await res.json()
        alert(data.error || 'Generation failed')
      }
    } catch {
      alert('Failed to generate content')
    } finally {
      setGenerating(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this content?')) return
    await fetch(`/api/content?id=${id}`, { method: 'DELETE' })
    fetchContent()
  }

  const handleUpdate = async (id: string, contentJson: Record<string, unknown>) => {
    await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, contentJson })
    })
    fetchContent()
  }

  const handleLogout = async () => {
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    router.push('/login')
  }

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-700 bg-slate-800/50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-200">Auto Content Engine</h1>
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>Logout</Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Generate Content</h2>
          
          <div className="space-y-4">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Make a motivational fitness post for beginners"
              rows={3}
            />

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Platforms</label>
              <div className="flex gap-3">
                {PLATFORMS.map(platform => (
                  <button
                    key={platform}
                    onClick={() => togglePlatform(platform)}
                    className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-colors ${
                      selectedPlatforms.includes(platform)
                        ? 'bg-indigo-500 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={handleGenerate} loading={generating} disabled={!prompt.trim() || selectedPlatforms.length === 0}>
              Generate Content
            </Button>
          </div>
        </Card>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-200">Your Content</h2>
            <div className="flex gap-2">
              {['all', 'DRAFT', 'SCHEDULED', 'PUBLISHED'].map(status => (
                <button
                  key={status}
                  onClick={() => { setFilter(status); fetchContent() }}
                  className={`px-3 py-1 rounded text-sm ${
                    filter === status
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {status === 'all' ? 'All' : status.toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {content.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-slate-400">No content yet. Generate some content above!</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {content.map(item => (
                <ContentCard
                  key={item.id}
                  content={item}
                  onDelete={handleDelete}
                  onUpdate={handleUpdate}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}