# QuickClip

Temporary shared clipboard for two or more devices. Run it locally and expose it with ngrok — no database, no auth, no persistent storage.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Expose with ngrok

```bash
ngrok http 3000
```

Share the ngrok HTTPS URL with your other devices. Join the same room name on each device.

## How storage works

Clipboard text is kept in a JavaScript `Map` in `lib/store.ts`, inside the Node.js process memory. When you stop or restart the Next.js server, that process exits and the Map is discarded — every room is gone. There is no disk, Redis, or database write.
