# kuaichaproxy

HTTP API proxy for Kuaicha API — forwards requests to the kuaicha API from servers with unrestricted IP.

## Setup

```bash
cp config.example.txt config.txt
# edit config.txt and set KUAICHA_API_KEY
npm install
npm start
```

## Endpoints

- `GET /health` — health check
- `POST /discover` — search/query endpoint
- `POST /call` — invoke a tool by ID

## Environment

| Variable | Description | Default |
|---|---|---|
| `KUAICHA_API_KEY` | Your kuaicha API key | (required) |
| `KUAICHA_BASE_URL` | API base URL | `https://api.kuaicha.chat` |
| `PORT` | Listening port | `3000` |
