# heart-os

React/TypeScript dashboard for controlling and monitoring the Holland Hybrid
Heart prototype, a pneumatic soft robotics artificial heart.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS, Radix UI, shadcn-style components (`src/components/ui`)
- Plotly / Recharts for plotting
- react-router-dom (single route)

## Features

- **Heart control** — heart rate, drive pressure, systole ratio
- **Loop control** — systemic/pulmonary resistance and afterload compliance (Windkessel params)
- **Live telemetry** — preload/afterload pressures, flows, cardiac output via WebSocket, ring-buffered and rendered at 20 Hz
- **Video streams** — MJPEG feeds for heart and setup cameras
- **Experiment manager** — list/download logged experiment runs as CSV
- **Connection status** — polls backend heartbeat

## Backend contract

All API calls are made to the same origin under `/api` (e.g. `/api/heartbeat`).
In production nginx proxies `/api/` to the backend at `127.0.0.1:8000`; in
development Vite proxies `/api` to `http://127.0.0.1:8000`.

Expected backend endpoints (without the `/api` prefix):

| Endpoint                                     | Method | Purpose             |
| -------------------------------------------- | ------ | ------------------- |
| `/heartbeat`                                 | GET    | connection check    |
| `/control/heart`                             | POST   | set heart params    |
| `/control/loop`                              | POST   | set loop params     |
| `/ws/measurements`                           | WS     | streaming telemetry |
| `/experiment/list`                           | GET    | list logged runs    |
| `/experiment/download/:table_name`           | GET    | download run as CSV |
| `/video/heart_camera`, `/video/setup_camera` | GET    | MJPEG streams       |

## Dev

```bash
npm install
npm run dev
```

The dev server listens on `0.0.0.0:5173` and proxies `/api` to the backend on
`127.0.0.1:8000`.

## Build / deploy

```bash
just build   # tsc -b && vite build
just deploy  # build, copy dist/ to /var/www/heart_os, restart nginx
```
