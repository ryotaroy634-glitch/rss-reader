# RSS Reader - Tech News Aggregator

A web-based RSS reader and aggregator system that collects technology news from major media outlets and tech companies.

## Features

- **Multi-source aggregation**: Collects from news media, tech companies, and semiconductor companies
- **RSS and HTML scraping**: Falls back to HTML scraping when RSS feeds are unavailable
- **Automatic updates**: Scheduled updates every 30 minutes during active hours (PT 5:00-22:00)
- **Read/unread tracking**: Mark articles as read with persistent state
- **Category filtering**: Filter by news media, tech companies, or semiconductors
- **Source filtering**: Filter by individual news sources
- **Responsive UI**: Clean, modern interface with dark mode support

## Tech Stack

- **Frontend**: React, Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Feed Parsing**: rss-parser, cheerio
- **Scheduling**: node-cron

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Install dependencies:

```bash
cd rss-reader
npm install
```

2. Generate Prisma client and create database:

```bash
npm run db:generate
npm run db:push
```

3. Seed the database with sources (optional):

```bash
npm run db:seed
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running the Scheduler

To run the background scheduler that fetches feeds automatically:

```bash
npm run scheduler
```

The scheduler will:
- Run every 30 minutes during Pacific Time 5:00 AM - 10:00 PM
- Skip updates outside of active hours
- Initialize sources on first run

## API Endpoints

### GET /api/articles

Fetch articles with pagination and filters.

Query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `sourceId` - Filter by source ID
- `category` - Filter by category (NEWS_MEDIA, TECH_COMPANY, SEMICONDUCTOR)
- `isRead` - Filter by read status (true/false)
- `search` - Search in title and summary

### GET /api/sources

Fetch all sources with article counts.

Query parameters:
- `category` - Filter by category

### POST /api/refresh

Trigger manual feed refresh.

Body (optional):
- `sourceId` - Refresh a specific source only

### PATCH /api/articles/:id/read

Mark an article as read/unread.

Body:
- `isRead` - Boolean

### GET /api/stats

Get statistics about articles and sources.

## News Sources

### News Media
- Wall Street Journal Tech
- Bloomberg Technology
- Reuters Technology
- Financial Times Technology
- New York Times Technology
- Washington Post Technology
- Axios Technology
- CNBC Technology
- Yahoo News Japan IT

### Tech Companies
- OpenAI (Blog, News)
- Google Blog
- Meta (Newsroom, Engineering)
- Anthropic (News, Research)
- Apple Newsroom
- Amazon (News, AWS Blog)
- Microsoft (News, DevBlogs)
- Netflix (Newsroom, Tech Blog)
- Uber (Newsroom, Engineering)
- Airbnb (News, Engineering)

### Semiconductor Companies
- NVIDIA (News, Blog, IR)
- AMD (Newsroom, Community, IR)
- Broadcom (News, IR)
- Intel (Newsroom, Developer)

## Project Structure

```
rss-reader/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── articles/
│   │   │   ├── sources/
│   │   │   ├── refresh/
│   │   │   └── stats/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ArticleCard.tsx
│   │   ├── ArticleList.tsx
│   │   └── Sidebar.tsx
│   ├── lib/
│   │   ├── db/
│   │   │   ├── prisma.ts
│   │   │   └── seed.ts
│   │   ├── feeds/
│   │   │   ├── fetcher.ts
│   │   │   ├── parser.ts
│   │   │   └── sources.ts
│   │   ├── scheduler/
│   │   │   ├── cron.ts
│   │   │   ├── run.ts
│   │   │   └── timezone.ts
│   │   └── logger.ts
│   └── types/
│       └── index.ts
└── prisma/
    └── schema.prisma
```

## License

MIT
