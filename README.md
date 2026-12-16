# 🔧 Handy Man Cameroon

Trusted marketplace connecting households and businesses with skilled local workers across Cameroon.

**Live site:** https://handymancameroon.pages.dev/  
**Repository:** https://github.com/handymancameroon/HandyManCameroon  

> Note: An earlier deployment existed at https://handyman-buea.vercel.app. The **canonical production URL** in the codebase is **https://handymancameroon.pages.dev/** (Cloudflare Pages).

---

## Table of Contents

- Overview
- Live Demo
- Features
- Pages
- Categories
- Tech Stack
- Database Schema
- Getting Started
- Deployment
- Security
- Recent updates (changelog)
- Roadmap
- Contact

---

## Overview

Handy Man Cameroon is a two-sided marketplace for service seekers (clients) and skilled workers (plumbers, electricians, welders, builders, cleaners, and more) in Buea, Douala, Yaoundé, Bamenda, Limbe, and towns across Cameroon.

Built as lightweight **HTML / CSS / vanilla JavaScript** for fast loading on mobile and low-bandwidth networks. Backend is **Supabase** (Auth, Postgres, Storage).

### Geographic coverage

| Phase | Cities | Status |
|-------|--------|--------|
| Phase 1 | Buea, Limbe | Active |
| Phase 2 | Douala, Yaoundé, Bamenda | Supported |
| Phase 3 | Kribi, Bafoussam, Kumba, and nationwide (custom town) | Supported |

---

## Live Demo

**Production:** https://handymancameroon.pages.dev/

You can:

- Browse workers without signing in  
- Filter by category and town  
- Post jobs (free registration)  
- Create a worker profile via Login/Register (worker type) → Join flow (`join.html` still available by URL; **not** shown in the main menu)

---

## Features

### Clients

- Search and browse workers by category, skill, or town  
- Ratings and reviews  
- Direct WhatsApp / call  
- Post jobs and get workers notified by category  
- Multi-city support  

### Workers

- Worker profile with description, experience, portfolio photos  
- Job alerts for matching categories  
- Dashboard for profile and jobs  

### Admin

- Stats, users, jobs, disputes  
- Broadcast notifications  
- Verify workers, edit categories, moderation  

### Platform

- Mobile-first UI  
- EN / FR language switcher  
- Share button + QR code (points to pages.dev)  
- Report system  
- Security headers via Cloudflare `_headers`  

---

## Pages

| # | Page | File | Auth |
|---|------|------|------|
| 1 | Home | `index.html` | No |
| 2 | Find Workers | `workers.html` | No |
| 3 | Worker profile | `worker.html` | No |
| 4 | Find Jobs | `jobs.html` | No |
| 5 | Job details | `job.html` | No |
| 6 | Post a Job | `post-job.html` | Yes |
| 7 | Login / Register | `login.html` | No |
| 8 | Join as Worker (profile form) | `join.html` | Yes (page kept; **removed from main menu**) |
| 9 | Dashboard | `dashboard.html` | Yes |
| 10 | Admin | `admin.html` | Admin only |
| 11 | Report | `report.html` | No |
| 12 | Contact | `contact.html` | No |
| 13 | FAQ | `faq.html` | No |
| — | Core logic | `app.js` | — |
| — | Styles | `style.css` | — |
| — | Config (public keys only) | `config.js` | — |

### Main navigation (current)

Home · Find Workers · Find Jobs · Contact Us · **Post a Job** · Login  

**Join as Worker** was removed from the menu bar to free space. Worker signup remains via Login/Register and `join.html`.

---

## Categories

Standard categories used in filters, join form, post-job form, and `FALLBACK_CATEGORIES` in `app.js`:

- Plumbing  
- Electrical  
- Carpentry  
- Cleaning  
- Painting  
- Masonry  
- **Builder** *(added)*  
- **Welder** *(added)*  
- Auto Mechanics  
- Phone/Laptop Repair  
- Hairdressing  
- Catering  
- Nanny  
- House help  
- General Labour  
- Laundry services  
- Transporter  
- Errands  
- Construction Engineer  
- Teacher/Tutors  
- Lawyer  
- Family Doctors  
- Stay at Home Nurse  
- Security Guard  
- Gardener  
- Others (custom, max 5 words)  

**Note:** “Plumbing” covers plumbing work. A separate “Plumber” category was **not** added (no duplicate).

Display names use translation keys internally (`cat_Plumbing`, etc.); users only see normal labels (Plumbing, Builder, Welder…).

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Backend | Supabase (Auth, Postgres, Storage) |
| Hosting | Cloudflare Pages (`handymancameroon.pages.dev`) |
| Optional | Vercel (legacy URL may still resolve) |

---

## Configuration

Public config is in `config.js` (never put the **service role** key here):

- `SUPABASE_URL`  
- `SUPABASE_ANON_KEY` / publishable key  
- `ADMIN_EMAIL` (site admin UI check)  

---

## Security (summary)

- Only anon/publishable keys in the browser  
- Admin UI is client-side; **RLS on Supabase must enforce real access control**  
- `_headers`: X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy  
- Admin/dashboard: noindex + no-store  

---

## Recent updates (changelog)

### December 2026

- Confirmed production site: **https://handymancameroon.pages.dev/** aligned with this repo  
- Added categories: **Builder**, **Welder** (kept existing **Plumbing**; no duplicate Plumber)  
- Category lists synced across `app.js`, `workers.html`, `jobs.html`, `join.html`, `post-job.html`  
- Removed **Join as Worker** from main navigation (and footer links) to free menu space; `join.html` still works  
- README updated for live URL, categories, nav, hosting, and security notes  

### November 2026 (prior work on repo)

- Share URL + QR pointing at pages.dev  
- FAQ, sitemap, robots, web manifest  
- Worker/job/admin and i18n (EN/FR) improvements  

---

## Getting Started

1. Clone:  
   `git clone https://github.com/handymancameroon/HandyManCameroon.git`  
2. Configure `config.js` with your Supabase project URL and anon key  
3. Serve static files locally (e.g. `python -m http.server 8000`)  
4. Deploy: connect the GitHub repo to **Cloudflare Pages** (production domain: `handymancameroon.pages.dev`)

---

## Roadmap

- Keep category list aligned with real demand in Cameroon  
- Strengthen RLS and admin-only policies  
- Optional CSP headers  
- GPS / map-based location (later phase)  

---

## Contact

- Live site: https://handymancameroon.pages.dev/  
- GitHub: https://github.com/handymancameroon  
- Site admin email (in `config.js`): as configured in `ADMIN_EMAIL`  

---

© 2026 Handy Man Cameroon — Connecting people with skilled workers across Cameroon.
