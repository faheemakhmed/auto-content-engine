# AI Content Automation Engine - MVP Specification

## 1. Project Overview

- **Project Name**: Auto Content Engine
- **Type**: Web Application (SaaS)
- **Core Functionality**: Generate and schedule platform-specific social media content from a single prompt using OpenAI
- **Target Users**: Content creators, social media managers, small business owners

## 2. Tech Stack

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS
- **Backend**: Next.js API Routes (Serverless)
- **Database**: PostgreSQL with Prisma ORM
- **AI**: OpenAI API (GPT-4 for text generation)
- **Auth**: Simple email-only with JWT tokens

## 3. UI/UX Specification

### Layout Structure

- **Header**: Logo (left), User email + logout (right)
- **Main Content**: Single-page dashboard with three main sections
- **Responsive Breakpoints**:
  - Mobile: < 640px (single column)
  - Tablet: 640px - 1024px (two columns)
  - Desktop: > 1024px (full layout)

### Visual Design

- **Color Palette**:
  - Background: `#0f172a` (slate-900)
  - Card Background: `#1e293b` (slate-800)
  - Primary: `#6366f1` (indigo-500)
  - Primary Hover: `#4f46e5` (indigo-600)
  - Success: `#22c55e` (green-500)
  - Warning: `#f59e0b` (amber-500)
  - Text Primary: `#f8fafc` (slate-50)
  - Text Secondary: `#94a3b8` (slate-400)
  - Border: `#334155` (slate-700)

- **Typography**:
  - Font Family: `Inter` (Google Fonts)
  - Headings: 24px (h1), 20px (h2), 16px (h3)
  - Body: 14px
  - Small: 12px

- **Spacing**: 4px base unit (0.25rem increments)

- **Visual Effects**:
  - Card shadows: `0 4px 6px -1px rgba(0,0,0,0.3)`
  - Border radius: 8px (cards), 6px (buttons), 4px (inputs)
  - Transitions: 150ms ease-in-out

### Components

1. **Input Section**
   - Textarea for prompt (min 3 rows, max 5 rows)
   - Platform checkboxes (Instagram, YouTube, Facebook)
   - Generate button (primary style)
   - Loading state with spinner

2. **Content Card**
   - Platform badge (color-coded)
   - Content preview (caption/title/description)
   - Action buttons: Edit, Schedule, Delete
   - Status indicator (draft/scheduled/published)

3. **Schedule Modal**
   - Date picker
   - Time picker
   - Confirm/Cancel buttons

4. **Dashboard Table**
   - Columns: Platform, Preview, Status, Scheduled, Actions
   - Pagination (10 items per page)
   - Filter by status

## 4. Database Schema

### User
```
id: UUID (primary key)
email: String (unique)
password: String (hashed)
createdAt: DateTime
```

### Content
```
id: UUID (primary key)
userId: UUID (foreign key)
prompt: String
platform: Enum (INSTAGRAM, YOUTUBE, FACEBOOK)
contentJson: JSON
status: Enum (DRAFT, SCHEDULED, PUBLISHED)
scheduledAt: DateTime (nullable)
createdAt: DateTime
updatedAt: DateTime
```

## 5. API Routes

### POST /api/auth/register
- Body: `{ email, password }`
- Response: `{ token, user }`

### POST /api/auth/login
- Body: `{ email, password }`
- Response: `{ token, user }`

### GET /api/content
- Headers: `Authorization: Bearer <token>`
- Query: `?status=&platform=&page=`
- Response: `{ content: [], total, page, pages }`

### POST /api/generate
- Headers: `Authorization: Bearer <token>`
- Body: `{ prompt, platforms: [] }`
- Response: `{ results: {} }`

### POST /api/schedule
- Headers: `Authorization: Bearer <token>`
- Body: `{ contentId, scheduledAt }`
- Response: `{ content }`

### PUT /api/content/:id
- Headers: `Authorization: Bearer <token>`
- Body: `{ contentJson }`
- Response: `{ content }`

### DELETE /api/content/:id
- Headers: `Authorization: Bearer <token>`
- Response: `{ success }`

### GET /api/me
- Headers: `Authorization: Bearer <token>`
- Response: `{ user }`

## 6. Background Worker

- Runs every 60 seconds via setInterval in API route
- Queries for scheduled content where `scheduledAt <= now` and `status = SCHEDULED`
- Updates status to `PUBLISHED`
- Logs published content IDs

## 7. AI Prompt Engineering

System prompt for content generation:
```
You are a social media content expert. Generate platform-optimized content for the given idea.
- Instagram: Use emojis, hashtags, keep caption under 2200 chars
- YouTube: Hook-based title, structured description, ~60 second script
- Facebook: Conversational tone, longer posts, engagement-focused

Output JSON format:
{
  "instagram": { "caption": "", "image_prompt": "" },
  "youtube": { "title": "", "description": "", "script": "" },
  "facebook": { "post": "" }
}
```

## 8. Acceptance Criteria

1. User can register and login with email/password
2. User can enter a prompt and select platforms
3. AI generates platform-specific content
4. Generated content is stored in PostgreSQL
5. User can view all generated content in dashboard
6. User can schedule content for future publication
7. Background worker auto-publishes scheduled content
8. User can edit content before scheduling
9. User can regenerate content
10. Clean, responsive UI with loading states

## 9. Folder Structure

```
/app
  /api
    /auth/[...auth].ts
    /content/index.ts
    /generate/index.ts
    /schedule/index.ts
    /me/index.ts
    /worker/index.ts
  /login/page.tsx
  /register/page.tsx
  /dashboard/page.tsx
  /layout.tsx
  /page.tsx
/components
  /ui (Button, Input, Modal, etc.)
  /dashboard (ContentCard, ScheduleModal, etc.)
/lib
  /prisma.ts
  /auth.ts
  /openai.ts
/prisma
  /schema.prisma
/public
```