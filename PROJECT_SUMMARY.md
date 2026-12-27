# Hackademy engineering overview

The React client uses React Router and CSS Modules. The Node.js API uses Express 5 and Mongoose with MongoDB.

## Repository map

| Location | Responsibility |
| --- | --- |
| client/src/App.js | Public routes, protected routes, and session verification |
| client/src/pages | Learn guides, five Arcade games, Radar, Recovery Coach, and Leaderboard |
| client/src/pages/aiGuides.js and client/public/images/learn | AI threat articles and locally hosted figures with source attribution |
| client/src/pages/useCallAudio.js | Browser-generated ringtone, alert, and hang-up cues |
| client/src/pages/archive202*.json | Saved, dated Radar samples loaded by year when needed |
| client/src/utils/api.js | API requests and bearer session headers |
| server/session.js | Resolves the authenticated player for protected API requests |
| server/arcade.js | Shared scoring, recent round deduplication, and legacy migration |
| server/controllers/gameController.js | Knowledge Check sessions and answer grading |
| server/privacy.js | Before You Post rounds and scoring |
| server/radar.js | Public-source news ingestion, filtering, and caching |
| server/recovery.js and server/reconcile.js | Structured incident classification and checks for common Hinglish phrasing |

## Sessions and persistence

Handle sign-in issues a returning-player token and a separate active session key. The browser keeps the returning token in localStorage and the active key in sessionStorage. Protected requests send the active key as a bearer token. Signing out invalidates the key. Returning players use the token saved in their browser to reclaim their handle.

MongoDB stores users, Arcade bests, and Knowledge Check sessions. Quiz sessions include the question order and answer history. Each result updates a single user record with its game best, total, and counters. The user record retains the latest 64 round identifiers for duplicate-save protection. The leaderboard sorts by total, then by username. Knowledge Check uses server-owned quiz sessions. Phishing Simulator, Link Decoder, and Before You Post submit answer sets for server grading. UPI Practice Call submits the sequence of choices for validation. A versioned migration runs before the API starts serving requests and keeps the original score and bests in the user record.

## Request and data flows

### Sign-in and protected routes

1. The client posts the handle and any stored returning token to the sign-in endpoint.
2. The backend validates the handle and issues a session key. The app verifies saved sessions before rendering protected routes and returns guests to their requested page after sign-in.
3. API middleware looks up the active session and attaches the authenticated player to the request. Score submissions are associated with that player.

### Scoring and persistence

The user document holds five per-game bests, their sum, play counters, and the recent round history. Knowledge Check additionally stores a separate game-session document with the selected questions, submitted answers, and completion status. Score updates use a single MongoDB update pipeline so simultaneous writes to different game bests do not replace one another. Duplicate detection is bounded by the 64 retained round identifiers.

### Radar feeds and playback

The backend fetches RSS over HTTPS, parses and filters dated stories, and caches results in memory by year. Healthy recent queries refresh after ten minutes and annual queries after one hour. Partial failures retry sooner. The frontend can use bundled annual samples and labels their collection date. Playback uses elapsed time to advance the map, monthly spotlight, and cumulative headline counts together.

## API map

The health check at GET / and sign-in at POST /api/user are public. The remaining endpoints below require an active session.

| Endpoint | Purpose |
| --- | --- |
| GET /api/session | Verify the active session |
| POST /api/user/logout | End the active session |
| GET /api/user/:username | Get player information |
| GET /api/arcade | Get personal bests and the Arcade total |
| POST /api/game/start, /api/game/submit, /api/game/finish | Start, answer, and finish a Knowledge Check session |
| POST /api/score | Grade complete Phishing Simulator or Link Decoder answers |
| POST /api/practice-call | Validate and score a simulated call path |
| GET and POST /api/privacy | Load Before You Post cases and grade submitted choices |
| GET /api/leaderboard and /api/stats | Get rankings and aggregate statistics |
| GET /api/radar | Get recent headlines or a calendar-year sample using the year query parameter |
| POST /api/recovery | Classify an incident description when AI is enabled |

## Recovery data flow

The AI endpoint returns structured suggestions for the affected account, access status, channel, and risks. The client uses confirmed answers to choose checklist steps and contact actions. Email drafts and clipboard text are composed in the browser using placeholders for details the user fills in.

See the [README](readme.md) for setup and deployment.
