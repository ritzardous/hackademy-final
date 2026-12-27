# Hackademy engineering overview

The React client uses React Router and CSS Modules. The Node.js API uses Express 5 and Mongoose with MongoDB.

## Repository map

| Location | Responsibility |
| --- | --- |
| client/src/App.js | Public routes, protected routes, and session verification |
| client/src/pages | Learn guides, five Arcade games, Radar, Recovery Coach, and Leaderboard |
| client/src/utils/api.js | API requests and bearer session headers |
| server/session.js | Resolves the authenticated player for protected API requests |
| server/arcade.js | Shared scoring, recent round deduplication, and legacy migration |
| server/controllers/gameController.js | Knowledge Check sessions and answer grading |
| server/privacy.js | Before You Post rounds and scoring |
| server/radar.js | Public-source news ingestion, filtering, and caching |
| server/recovery.js and server/reconcile.js | Structured incident classification and checks for common Hinglish phrasing |

## Sessions and persistence

Handle sign-in issues a returning-player token and a separate active session key. The browser keeps the returning token in localStorage and the active key in sessionStorage. Protected requests send the active key as a bearer token. Signing out invalidates the key. Returning players use the token saved in their browser to reclaim their handle.

MongoDB stores users, Arcade bests, and Knowledge Check sessions. Quiz sessions include the question order and answer history. Each result updates a single user record with its game best, total, and counters. The user record retains the latest 64 round identifiers for duplicate-save protection. The leaderboard sorts by total, then by username.

## API map

The health check at GET / and sign-in at POST /api/user are public. The remaining endpoints below require an active session.

| Endpoint | Purpose |
| --- | --- |
| GET /api/session | Verify the active session |
| POST /api/user/logout | End the active session |
| GET /api/user/:username | Get player information |
| GET /api/arcade | Get personal bests and the Arcade total |
| POST /api/game/start, /submit, /finish | Start, answer, and finish a Knowledge Check session |
| POST /api/score | Grade complete Phishing Simulator or Link Decoder answers |
| POST /api/practice-call | Validate and score a simulated call path |
| GET and POST /api/privacy | Load Before You Post cases and grade submitted choices |
| GET /api/leaderboard and /api/stats | Get rankings and aggregate statistics |
| GET /api/radar | Get recent headlines or a calendar-year sample using the year query parameter |
| POST /api/recovery | Classify an incident description when AI is enabled |

See the [README](readme.md) for setup and deployment.
