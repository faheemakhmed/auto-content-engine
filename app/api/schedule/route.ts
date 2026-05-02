import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { contentId, scheduledAt } = await request.json()

    if (!contentId || !scheduledAt) {
      return NextResponse.json({ error: 'Content ID and scheduled time required' }, { status: 400 })
    }

    const content = await prisma.content.findFirst({
      where: { id: contentId, userId: user.id }
    })

    if (!content) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 })
    }

    const updated = await prisma.content.update({
      where: { id: contentId },
      data: {
        status: 'SCHEDULED',
        scheduledAt: new Date(scheduledAt)
      }
    })

    return NextResponse.json({ content: updated })
  } catch (error) {
    console.error('Schedule error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}