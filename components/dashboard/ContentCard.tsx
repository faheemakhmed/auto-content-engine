'use client'

import { useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import ScheduleModal from './ScheduleModal'

interface ContentData {
  id: string
  prompt: string
  platform: string
  contentJson: Record<string, unknown>
  status: string
  scheduledAt: string | null
  createdAt: string
}

interface ContentCardProps {
  content: ContentData
  onDelete: (id: string) => void
  onUpdate: (id: string, contentJson: Record<string, unknown>) => void
}

const platformColors: Record<string, string> = {
  INSTAGRAM: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  YOUTUBE: 'bg-red-500/20 text-red-400 border-red-500/30',
  FACEBOOK: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
}

const statusColors: Record<string, string> = {
  DRAFT: 'bg-slate-500/20 text-slate-400',
  SCHEDULED: 'bg-amber-500/20 text-amber-400',
  PUBLISHED: 'bg-green-500/20 text-green-400'
}

export default function ContentCard({ content, onDelete, onUpdate }: ContentCardProps) {
  const [showSchedule, setShowSchedule] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editJson, setEditJson] = useState(JSON.stringify(content.contentJson, null, 2))

  const preview = (() => {
    const data = content.contentJson as Record<string, string>
    if (content.platform === 'INSTAGRAM') return data.caption?.substring(0, 100) + '...'
    if (content.platform === 'YOUTUBE') return data.title || data.description?.substring(0, 100)
    if (content.platform === 'FACEBOOK') return data.post?.substring(0, 100) + '...'
    return ''
  })()

  const handleSaveEdit = () => {
    try {
      const parsed = JSON.parse(editJson)
      onUpdate(content.id, parsed)
      setIsEditing(false)
    } catch {
      alert('Invalid JSON')
    }
  }

  return (
    <>
      <Card className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 text-xs font-medium rounded border ${platformColors[content.platform]}`}>
                {content.platform}
              </span>
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${statusColors[content.status]}`}>
                {content.status}
              </span>
            </div>
            
            {isEditing ? (
              <textarea
                value={editJson}
                onChange={(e) => setEditJson(e.target.value)}
                className="w-full h-48 px-2 py-1 bg-slate-900 border border-slate-700 rounded text-slate-300 text-sm font-mono"
              />
            ) : (
              <p className="text-slate-300 text-sm mb-2 line-clamp-2">{preview}</p>
            )}
            
            <p className="text-slate-500 text-xs mb-2">Original: {content.prompt}</p>
            
            {content.scheduledAt && (
              <p className="text-slate-400 text-xs">
                Scheduled: {new Date(content.scheduledAt).toLocaleString()}
              </p>
            )}
          </div>
          
          <div className="flex flex-col gap-1">
            {isEditing ? (
              <>
                <Button size="sm" onClick={handleSaveEdit}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
              </>
            ) : (
              <>
                {content.status === 'DRAFT' && (
                  <Button size="sm" onClick={() => setShowSchedule(true)}>Schedule</Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>Edit</Button>
                <Button size="sm" variant="danger" onClick={() => onDelete(content.id)}>Delete</Button>
              </>
            )}
          </div>
        </div>
      </Card>

      {showSchedule && (
        <ScheduleModal
          contentId={content.id}
          onClose={() => setShowSchedule(false)}
        />
      )}
    </>
  )
}