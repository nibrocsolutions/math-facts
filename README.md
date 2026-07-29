# Math Facts

Practice math flashcards for **addition**, **subtraction**, **multiplication**, and **division**. Built to run as a Docker container on a Raspberry Pi (or any Docker host) on port **8081**.

## Features

- On-screen answer entry for each flashcard
- Tracks problems asked, correct, and incorrect answers
- Green check + success sound on correct; red X + miss sound on incorrect
- Sound can be toggled on/off (preference saved in the browser)
- Optional timer for a practice set
- Configurable number of problems per set
- Default: single-digit operands; configurable to 2 or 3 digits
- Default: mixed operators; choose any combination of +, −, ×, ÷

## Quick start (Raspberry Pi / any Docker host)

### Option A — Docker Compose (recommended)

```bash
git clone https://github.com/nibrocsolutions/math-facts.git
cd math-facts
docker compose up -d --build
```

Open: `http://<pi-ip-or-hostname>:8081`

### Option B — Docker only

```bash
git clone https://github.com/nibrocsolutions/math-facts.git
cd math-facts
docker build -t math-facts .
docker run -d --name math-facts -p 8081:8081 --restart unless-stopped math-facts
```

### Stop / update

```bash
# Compose
docker compose down
git pull
docker compose up -d --build

# Plain Docker
docker stop math-facts && docker rm math-facts
git pull
docker build -t math-facts .
docker run -d --name math-facts -p 8081:8081 --restart unless-stopped math-facts
```

## Requirements

- Docker (and optionally Docker Compose)
- Works on Raspberry Pi (ARM) and typical servers (amd64) via the official `nginx` Alpine image

## Local development (no Docker)

Serve the `public/` folder with any static file server, for example:

```bash
python3 -m http.server 8081 --directory public
```

Then open `http://localhost:8081`.

## Project layout

```
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── public/
│   ├── index.html
│   ├── css/styles.css
│   └── js/
│       ├── app.js
│       └── sounds.js
└── README.md
```

## License

MIT
