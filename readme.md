# Hackademy

<img src="client/public/hackademy.svg" alt="Hackademy shield logo" width="80" height="80">

[Open Hackademy](https://tryhackademy.vercel.app) · [@ritzardous](https://github.com/ritzardous)

Hackademy helps people in India recognise digital scams, practise decisions in fictional scenarios, and find practical recovery steps after an incident. The landing page and handle sign-in are public. Learn, Play, Radar, Recovery, and Leaderboard require a session.

## What you can do

| Section | What it offers |
| --- | --- |
| [Learn](https://tryhackademy.vercel.app/learn) | 16 guides on topics including UPI scams, digital arrest, fake jobs, WhatsApp account takeover, and AI-assisted fraud such as cloned voices, deepfake stock tips, fake benefit announcements, impersonated support chatbots, and fake AI apps. Newer articles include read-aloud support, exercises, and credited illustrations from Indian agencies and regulators. |
| [Play](https://tryhackademy.vercel.app/games) | Six scored games. Second Signal asks players to choose one verification channel per case, then act on what they learn. Knowledge Check asks five questions. Phishing Simulator and Link Decoder practise identifying suspicious content. UPI Practice Call simulates a refund call with an optional ringtone, spoken dialogue, and an incoming payment alert. Before You Post lets you redact private details from fictional documents. |
| [Radar](https://tryhackademy.vercel.app/radar) | An India map and year-by-year headline playback, a global security feed, and a separate official figures view. |
| [Recovery](https://tryhackademy.vercel.app/recovery) | Describe an incident in English, Hindi, or Hinglish, or choose what happened manually. Review the assessment, follow a checklist, and copy or open a reporting draft in email. |
| [Leaderboard](https://tryhackademy.vercel.app/leaderboard) | Compare Arcade totals and see platform statistics. |

### Arcade scoring

Each game contributes up to 100 points. The leaderboard adds your best completed score in each game for a maximum of 600. Knowledge Check awards 20 points per correct answer. Phishing and Link Decoder award a rounded percentage of correct answers. UPI Practice Call awards 100 for independently verifying the refund, 75 for declining the payment request, or zero for sending it. Before You Post grades the first draft of each of five posts. Each draft earns 20 points if it hides exactly the private fields, 10 if it also hides useful details, or zero if private details remain visible. Corrections help you finish the exercise. Second Signal awards 10 points for the strongest verification step and 10 for the best response in each of five cases. The Arcade scoreboard shows all six bests and how many games you have mastered with a perfect score.

The API grades submitted answers and checks possible call paths. The quiz also validates session ownership and question order. Scoring updates the personal best and total together. Recent round IDs prevent repeat saves from incrementing the game count within the retained history window. On first startup with the scoring migration, legacy per-game bests are capped at 100 and originals are retained.

### Radar sources

Radar combines Google News search results with feeds from The Indian Express, The Hacker News, SecurityWeek, and CISA. Annual playback shades regions by sampled headline mentions and features one story per month. Pause playback to browse headlines through the current month. Saved headline data covers 2021–2026 and can play if the upstream feeds are unavailable. Global security headlines stay separate from the India map. The official figures view uses a cumulative Ministry of Home Affairs snapshot through February 2025. News coverage can include several headlines about the same incident.

### Recovery Coach

AI analysis uses Groq to suggest structured risk labels and account details. Users can edit the assessment before the app builds a plan from reviewed instructions and fixed official links. Without a key, or if the provider is unavailable or rate-limited, manual assessment still works. The manual option keeps answers in the browser. AI analysis sends the description to Groq after removing numbers and common link patterns. Leave out names, passwords, codes, and account details. The plan includes an incident-specific reporting draft, official contact options, and a checklist you can print or save as a PDF. Done, thanks closes the plan and offers a way back to it.

## Stack and architecture

| Layer | Technology | Role |
| --- | --- | --- |
| Web client | React 18, React Router 6, Create React App | Single-page application with public landing and sign-in routes and a shared guard for protected pages |
| Interface | CSS Modules, Lucide, custom SVG artwork, GSAP, Three.js | Responsive UI, interface icons, motion, and the landing-page scene |
| Charts and audio | Chart.js, Recharts, Web Audio, browser speech synthesis | Leaderboard charts, practice-call sound effects, and spoken prompts |
| HTTP | Axios and Fetch | Session-aware API requests and Radar feed refreshes |
| Backend | Node.js, Express 5, dotenv, CORS | JSON API, environment configuration, and origin policy |
| Persistence | MongoDB and Mongoose 8 | Player sessions, best scores, aggregate counters, and quiz history |
| External inputs | RSS via fast-xml-parser, Groq chat completions | Radar headline samples and optional Recovery incident classification |
| Hosting | Vercel and Render | Static frontend and separate Node web service |

```mermaid
flowchart LR
    Player --> Web["React SPA on Vercel"]
    Web -->|"HTTPS JSON and bearer session key"| API["Express API on Render"]
    API --> DB[("MongoDB")]
    API --> RSS["Public news and security feeds"]
    API --> Groq["Groq incident classification"]
    Saved["Bundled Radar snapshots"] --> Web
```

The API controls session ownership, grading, and persistence. The browser renders games, articles, and recovery plans. Learn content and Radar snapshots ship with the frontend. Recovery contact routes and checklist text are defined in the client, while the optional model supplies an assessment the learner can correct.

See the [engineering overview](PROJECT_SUMMARY.md) for request flows, storage, and the protected endpoint inventory.

## Local development

Use Node.js 22 or newer, npm, and a MongoDB connection string.

Create **server/.env** with the following settings.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection string. Required. |
| PORT | Express port. Defaults to 5000. |
| NODE_ENV | Runtime environment. |
| FRONTEND_URL | Additional allowed frontend origin. |
| GROQ_API_KEY | Optional server-side credential for Recovery Coach analysis. |

Keep credentials out of source control and client environment variables. The development client calls localhost:5000.

Run the backend and frontend from separate terminals.

    cd server
    npm ci
    npm run dev

    cd client
    npm ci
    npm start

Run the server first, then open [localhost:3000](http://localhost:3000). Visit the backend root on port 5000 to check that it started. The server connects to MongoDB and applies the Arcade score migration before listening. For the production frontend build, set REACT_APP_BACKEND_URL to your API origin before running npm run build.

## Deployment

The production React frontend is hosted on Vercel and the Express API on Render. Both deploy from main. The Vercel client configuration rewrites application routes to the SPA entry point so direct links work. Set REACT_APP_BACKEND_URL on the frontend and set MONGODB_URI, FRONTEND_URL, and the optional GROQ_API_KEY on the Render Web Service.

After publishing, check both services independently. Sign in and check that the Arcade loads five personal bests. Start a Radar replay and check whether it is using live or saved coverage. If Groq is configured, test a fictional incident to confirm the AI assessment works in addition to the manual flow.

## Checks

From client, run npm run build and npm test -- --watchAll=false --runInBand. From server, run node --test arcade.test.js privacy.test.js secondSignal.test.js. These cover the client suite and the server scoring checks.

See the [engineering overview](PROJECT_SUMMARY.md) for project structure, session handling, and API routes.
