# STI College Alabang — Campus Tour Analytics Portal

The official web analytics and leaderboard dashboard for the **2D Web-Based Virtual Campus Tour Game of STI College Alabang**. Built for STI Marketing and Admissions staff, this portal connects directly to the game's hardened PostgreSQL backend to track student engagement, program interest, badge progression, and player feedback.

- **Analytics Portal:** [shabupo.github.io/Leaderboards](https://shabupo.github.io/Leaderboards/)
- **Virtual Campus Tour Game:** [goregone.itch.io/tourinsticollegealabang](https://goregone.itch.io/tourinsticollegealabang)

---

## Features

- **Authorized Staff Login:** Secured via **Supabase Auth** (email/password sign-in with public registration disabled) and PostgreSQL **Row Level Security (RLS)** so only authenticated STI staff can view private player feedback and export records.
- **Real-Time KPI Summary:** Displays total unique players recorded, the top explored academic program, average badges earned out of 9, and total feedback submissions.
- **Program Interest Distribution:** Visualizes the breakdown of players across **BSIT**, **BSBA**, **BSHM**, **BSTM**, and undecided visitors.
- **Interactive Leaderboard & Records:** Ranks players automatically by total badges earned (with earlier completion timestamps breaking ties), complete with live search by IGN or feedback, program filtering, and sorting by rank, recent activity, or alphabetical order.
- **One-Click CSV Export:** Exports filtered leaderboard records, earned badge lists, and player comments into a UTF-8 `.csv` report (`STI_Campus_Tour_Report_YYYY-MM-DD.csv`) ready for Microsoft Excel.

---

## Code Segregation & Repository Structure

The portal separates markup, styling, client logic, and security documentation into dedicated files for maintainability and clean auditing:

```text
Leaderboards/
├── index.html      # Semantic HTML structure for staff authentication and the analytics dashboard
├── style.css       # STI-branded responsive layout, KPI cards, progress bars, and table styling
├── app.js          # Supabase Auth session management, PostgREST queries, XSS escaping, and CSV export
├── pentest.md      # OWASP Web & API penetration test report detailing baseline tests and remediation
└── README.md       # Project documentation, security architecture, and deployment notes
```
---

## Features

- **Authorized Staff Login:** Secured via **Supabase Auth** (email/password sign-in with public registration disabled) and PostgreSQL **Row Level Security (RLS)** so only authenticated STI staff can view player feedback and export records.
- **Real-Time KPI Summary:** Displays total unique players recorded, the top explored academic program, average badges earned out of 9, and total feedback submissions.
- **Program Interest Distribution:** Visualizes the breakdown of players across **BSIT**, **BSBA**, **BSHM**, **BSTM**, and undecided visitors.
- **Interactive Leaderboard & Records:** Ranks players automatically by total badges earned (with earlier completion timestamps breaking ties), complete with live search by IGN or feedback, program filtering, and sorting by rank, recent activity, or alphabetical order.
- **One-Click CSV Export:** Exports filtered leaderboard records, earned badge lists, and player comments into a UTF-8 `.csv` report (`STI_Campus_Tour_Report_YYYY-MM-DD.csv`) ready for Microsoft Excel.

---

## Tracked Campus Badges

Players earn up to **9 badges** while exploring the virtual campus and completing orientation, program-specific minigames, and side quests.
---

## Tech Stack & Architecture

- **Frontend:** Single-file HTML5, CSS3, and Vanilla JavaScript (`index.html`)
- **Backend & Database:** Supabase (PostgreSQL, PostgREST API, Supabase Auth, Row Level Security)
- **Game Integration:** Godot Engine 4.7 (HTML5 Web Export syncing player progress via REST API)
- **Hosting:** GitHub Pages

---

## Deployment

This site is deployed automatically from the `main` branch via **GitHub Pages**. Any updates pushed to `index.html` rebuild and publish automatically within 1–2 minutes.

---

## Capstone Project

Developed as part of the **Bachelor of Science in Information Technology (BSIT)** Capstone Project at **STI College Alabang** (2026).