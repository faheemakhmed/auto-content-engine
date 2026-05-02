import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()

    const result = await prisma.content.updateMany({
      where: {
        status: 'SCHEDULED',
        scheduledAt: { lte: now }
      },
      data: { status: 'PUBLISHED' }
    })

    return NextResponse.json({ 
      published: result.count,
      timestamp: now.toISOString()
    })
  } catch (error) {
    console.error('Worker error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}