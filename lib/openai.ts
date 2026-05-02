import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export interface GeneratedContent {
  instagram?: {
    caption: string
    image_prompt: string
  }
  youtube?: {
    title: string
    description: string
    script: string
  }
  facebook?: {
    post: string
  }
}

const SYSTEM_PROMPT = `You are a social media content expert. Generate platform-optimized content for the given idea.

For each selected platform, generate:
- Instagram: Caption (with emojis + hashtags, under 2200 chars), Image prompt for AI image generation
- YouTube: Video title (hook-based), Description (structured), Script (~60 seconds, conversational)
- Facebook: Post text (engaging, conversational, slightly longer)

Output ONLY valid JSON in this exact format:
{
  "instagram": { "caption": "...", "image_prompt": "..." },
  "youtube": { "title": "...", "description": "...", "script": "..." },
  "facebook": { "post": "..." }
}

Only include platforms that were requested. Use engaging, authentic tone.`

export async function generateContent(prompt: string, platforms: string[]): Promise<GeneratedContent> {
  const platformList = platforms.map(p => p.toUpperCase()).join(', ')
  
  const userPrompt = `Generate content for: "${prompt}"
  
Requested platforms: ${platformList}

Generate ONLY the JSON output, no other text.`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt }
    ],
    temperature: 0.8,
    max_tokens: 2000
  })

  const content = response.choices[0]?.message?.content || '{}'
  
  try {
    return JSON.parse(content) as GeneratedContent
  } catch {
    return {}
  }
}