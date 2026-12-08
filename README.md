# SwiftParcel
ITUE301 Advanced Web Development Frameworks — Set A, roll 24aiml041, batch B.

## Local setup
Start MongoDB with `mongod --dbpath "$HOME/swiftparcel-mongodb/data" --bind_ip 127.0.0.1 --port 27017` (create the directory first).
In backend: run npm install, create .env from .env.example if absent, replace JWT_SECRET with a random secret, then run node seed.js and npm start.
Optional local demo accounts: set DEMO_PASSWORD when running node seed.js (customer@swiftparcel.test and agent@swiftparcel.test). Existing accounts are preserved.
In frontend: npm install, copy .env.example to .env if absent, npm run dev. Open http://localhost:5173.
Production preview: npm run build then npm run preview (http://localhost:4173).
Health: http://localhost:5000/api/v1/health.
Never commit actual .env files.

## API — /api/v1
| Method | Route | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /hubs | Public |
| PATCH | /hubs/:id | Agent |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner |
| PATCH | /parcels/:id/status | Agent |

## Richardson Maturity Model
Level 2: resource-oriented URLs and standard HTTP verbs and status codes.
Level 3 is not reached because responses do not advertise hypermedia links.

## Bundle measurement (Task 2)
| Build | Main JS (kB) | Gzip (kB) |
|---|---:|---:|
| Eager AgentPanel | 172.54 | 56.37 |
| Lazy AgentPanel | 173.49 | 56.83 |

Baseline measured on student's Mac using Vite 6.4.6; build time 394 ms. After build: 320 ms, separate AgentPanel chunk 0.41 kB (gzip 0.27 kB). Main JS grew by 0.95 kB (+0.55%), consistent with lazy-loading overhead outweighing the small panel. Under Chrome 3G throttling the chunk was absent before login and downloaded on agent navigation (HTTP 200, 2.03 s). Use production preview and Network throttling to verify the separate AgentPanel chunk.

## Cache timing and scaling (Task 5)
GET /hubs caches MongoDB results in node-cache for 60 seconds. PATCH /hubs/:id invalidates hubs:all. X-Cache reports MISS or HIT.

| Trial | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 76 | 5 |
| 2 | 32 | 2 |
| 3 | 3 | 2 |
| Average | 37.00 | 3.00 |

Measured average HIT latency was 91.89% lower than MISS (37 ms vs 3 ms), demonstrating the benefit of avoiding repeated database queries. Trial 1 is screenshot-verified; trials 2 and 3 were reported by the student from Postman.

With three backend instances, each node-cache holds a separate copy; invalidating one leaves stale data on the others. Replace it with shared Redis and coordinated invalidation.
An in-process EventEmitter cannot deliver events to other instances and pending work disappears on process failure.
Replace it with a durable queue (e.g. RabbitMQ or Redis-backed BullMQ) and separate workers with retries and idempotent jobs.
Externalizing cache and background work keeps API instances stateless and interchangeable.

Parcel booking emits parcel-booked after persistence; a listener simulates notification with a two-second timer. The HTTP response does not await the listener.

## Verification
Student has demonstrated successful login, parcel creation, parcel list, correct charges and cancellation. Additional evidence: Postman booking HTTP 201 (60 ms, 2/2 assertions), duplicate email HTTP 409 (164 ms, 1/1 assertion), cache MISS/HIT (2/2 assertions each), authorized hub PATCH HTTP 200 (31 ms), and saved Parcel documents in Compass. Notification start 09:45:29.672 UTC, POST 201 logged at 54.38 ms, notification done 09:45:31.673 UTC (2.001 s). Network evidence uses Chrome's 3G preset. The entire Postman collection was not independently verified; remaining cases include ownership, invalid weight, and sequential status transitions.

Repository naming: actual suffix is bbatch rather than B; faculty approval is not confirmed.
