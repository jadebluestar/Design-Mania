# ASME Speed Modeling Competition Platform

A real-time engineering competition platform where participants download CAD drawings, create 3D models, calculate weights, and compete on a live leaderboard.

## Live Demo

[Deployed on Vercel](https://design-mania.vercel.app?utm_source=chatgpt.com)

---

## Table of Contents

* Features
* Tech Stack
* Database Schema
* Architecture
* WebSocket vs Polling
* Scoring System
* File Storage
* Installation
* Environment Variables
* Deployment
* Security Notes
* Troubleshooting
* License
* Contributors

---

## Features

### Admin Features

* Start, pause, resume, and stop competition timer
* Set material type and reference weight
* Upload 2D CAD drawings
* View real-time leaderboard
* Export results to CSV
* Reset competition (clears submissions while keeping participants)
* Delete all participants permanently

### Participant Features

* Register with name, email, and college
* Download CAD drawings
* Upload CAD models (STEP, STL, IGES, ZIP)
* Enter calculated weight
* View synchronized real-time timer
* Check submission status
* Receive instant score calculation

### Technical Features

* Real-time synchronization using WebSockets
* Responsive UI with Tailwind CSS
* Animated engineering-themed background
* Glassmorphism interface design
* Framer Motion animations

---

## Tech Stack

| Category    | Technology                     |
| ----------- | ------------------------------ |
| Frontend    | React 18 + TypeScript          |
| Build Tool  | Vite                           |
| Styling     | Tailwind CSS                   |
| Animations  | Framer Motion                  |
| 3D Graphics | Three.js + React Three Fiber   |
| Database    | Supabase (PostgreSQL)          |
| Real-time   | Supabase Realtime (WebSockets) |
| Deployment  | Vercel                         |

---

## Database Schema

### Competitions Table

```sql
CREATE TABLE competitions (
  id               INTEGER PRIMARY KEY DEFAULT 1,
  status           TEXT NOT NULL DEFAULT 'waiting',
  reference_weight DECIMAL(10,3) DEFAULT 0,
  material         TEXT NOT NULL DEFAULT '',
  drawing_url      TEXT,
  elapsed          INTEGER NOT NULL DEFAULT 0,
  started_at       TIMESTAMPTZ,
  paused_at        TIMESTAMPTZ,
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Participants Table

```sql
CREATE TABLE participants (
  id               SERIAL PRIMARY KEY,
  name             TEXT NOT NULL,
  email            TEXT NOT NULL UNIQUE,
  college          TEXT NOT NULL,
  has_submitted    BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_weight DECIMAL(10,3),
  file_url         TEXT,
  score            DECIMAL(6,2),
  weight_score     DECIMAL(6,2),
  time_score       INTEGER,
  time_taken       INTEGER,
  weight_delta     DECIMAL(10,3),
  time_submitted   TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## Architecture

### Single Source of Truth Pattern

The platform uses a centralized hook (`useCompetition.ts`) responsible for:

* Managing competition state
* Managing participant state
* Handling WebSocket subscriptions
* Synchronizing timers across all clients

```text
┌─────────────────────────────────────────────────────────┐
│                   useCompetition                       │
│                                                         │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │ Competition │ │ Participants│ │ Leaderboard │       │
│  │    State    │ │    State    │ │    State    │       │
│  └─────────────┘ └─────────────┘ └─────────────┘       │
│                         │                               │
│               ┌─────────▼─────────┐                     │
│               │ WebSocket Layer   │                     │
│               │   Subscriptions   │                     │
│               └─────────┬─────────┘                     │
└─────────────────────────┼───────────────────────────────┘
                          │
                          ▼
                 ┌──────────────────┐
                 │    Supabase      │
                 │   PostgreSQL     │
                 └──────────────────┘
```

---

## WebSocket vs Polling

### Why WebSockets Were Chosen

| Feature               | WebSocket            | Polling                          |
| --------------------- | -------------------- | -------------------------------- |
| Update Speed          | Instant              | Delayed                          |
| Network Usage         | Low                  | High                             |
| Server Load           | Lower                | Higher                           |
| Timer Accuracy        | High precision       | Can drift                        |
| User Experience       | Real-time            | Noticeable lag                   |
| Competition Integrity | Fair synchronization | Potential timing inconsistencies |

### Timer Synchronization Flow

```ts
const start = async () => {
  const now = new Date().toISOString();

  await supabase
    .from('competitions')
    .update({
      status: 'active',
      started_at: now,
      elapsed: 0
    })
    .eq('id', 1);
};

// Every client calculates elapsed time locally
const elapsed = (Date.now() - started_at) / 1000;
```

All clients remain synchronized because they derive time from the same `started_at` value.

---

## Scoring System

### Weight Score

```text
Weight Score =
100 - (
  |submitted_weight - reference_weight|
  / reference_weight
  × 100
)
```

### Time Bonus

```text
Time Bonus = max(0, 240 - time_taken_seconds)
```

### Time Score

```text
Time Score = 800 + Time Bonus
```

### Normalized Time Score

```text
Normalized Time Score =
((Time Score - 800) / 240) × 100
```

### Final Score

```text
Final Score =
(Weight Score × 0.7) +
(Normalized Time Score × 0.3)
```

---

## File Storage

### Storage Buckets

| Bucket          | Purpose             | File Types                         |
| --------------- | ------------------- | ---------------------------------- |
| `admin-drawing` | Admin CAD uploads   | PDF, PNG, JPG, DWG, DXF, STEP, STL |
| `submissions`   | Participant uploads | STEP, STL, IGES, ZIP, RAR          |

* Maximum file size: 50 MB per upload

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/jadebluestar/Design-Mania.git
cd Design-Mania
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Copy Environment Variables

```bash
cp .env.example .env
```

### 4. Configure Environment Variables

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run Database Migrations

Run the provided SQL schema inside the Supabase SQL Editor.

### 6. Start Development Server

```bash
npm run dev
```

---

## Environment Variables

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## Deployment

### Install Vercel CLI

```bash
npm install -g vercel
```

### Deploy

```bash
vercel
```

### Configure Environment Variables in Vercel

Add:

```env
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

### Add Vercel URL to Supabase Allowed Origins

```text
https://design-mania.vercel.app
```

Path:

```text
Supabase Dashboard → Settings → API → Additional Allowed Origins
```

---

## UI Features

### Engineering-Themed Interface

* Glassmorphism panels
* Grid-based technical backgrounds
* Monospace typography
* Animated lighting effects
* Technical corner borders

### 3D Background

* Rotating mechanical components
* Particle effects
* Interactive camera movement
* Mouse-follow glow effects

### Animations

* Framer Motion transitions
* Real-time animated timer digits
* Interactive hover states
* Loading indicators

---

## Security Notes

* `.env` is excluded using `.gitignore`
* File uploads include validation and size limits
* Basic email validation implemented
* Row Level Security (RLS) currently disabled for trusted local-network usage

---

## Troubleshooting

### Timer Not Syncing

* Verify WebSocket connection in browser console
* Ensure `started_at` is being updated correctly
* Confirm all systems use UTC time

### File Upload Failures

* Ensure file size is under 50 MB
* Verify storage buckets exist
* Check Supabase storage policies

### Login Issues

* Verify admin credentials
* Check Supabase connectivity
* Ensure required database tables exist

---

## License

MIT License

Created for the ASME Student Section at KLSGIT.

---

## Contributors

Built by the ASME Student Section KLSGIT.
