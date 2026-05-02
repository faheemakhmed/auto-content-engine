import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { generateContent } from '@/lib/openai'

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { prompt, platforms } = await request.json()

    if (!prompt || !platforms?.length) {
      return NextResponse.json({ error: 'Prompt and platforms required' }, { status: 400 })
    }

    const results = await generateContent(prompt, platforms)

    const createdContent = await Promise.all(
      platforms.map((platform: string) =>
        prisma.content.create({
          data: {
            userId: user.id,
            prompt,
            platform: platform.toUpperCase(),
            contentJson: results[platform.toLowerCase() as keyof typeof results] || {},
            status: 'DRAFT'
          }
        })
      )
    )

    return NextResponse.json({ results, content: createdContent })
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 })
  }
}