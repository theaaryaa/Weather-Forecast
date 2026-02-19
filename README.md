# Weather Forecast Application

API-driven weather app built from scratch with a React frontend and Express backend proxy for OpenWeatherMap.

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- External API: OpenWeatherMap

## Features
- OpenWeatherMap integration using `async/await`
- Backend proxy keeps API key on server side
- Robust error handling (invalid city, upstream failures)
- Fallback to stale cached weather if upstream API is unavailable
- Dynamic UI updates (loading, success, error, warning states)
- Environment-based configuration for frontend and backend
- Optional in-memory caching (`ENABLE_CACHE=true`)

## Project Structure
- `server/`: Express API proxy
- `client/`: React application
- `package.json` (root): helper scripts to run both apps together

## Setup
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure backend env:
   - Copy `server/.env.example` to `server/.env`
   - Set `OPENWEATHER_API_KEY`
3. Configure frontend env (optional if using default backend URL):
   - Copy `client/.env.example` to `client/.env`

## Run
- Run frontend and backend together:
  ```bash
  npm run dev
  ```
- Backend only:
  ```bash
  npm run dev:server
  ```
- Frontend only:
  ```bash
  npm run dev:client
  ```

## API Endpoint
- `GET /api/weather?city=London`

Success response example:
```json
{
  "success": true,
  "data": {
    "city": "London",
    "country": "GB",
    "temperature": 11.3,
    "feelsLike": 9.8,
    "humidity": 82,
    "description": "broken clouds",
    "icon": "04d",
    "windSpeed": 4.12,
    "updatedAt": "2026-02-19T10:00:00.000Z"
  },
  "meta": {
    "fromCache": false,
    "stale": false
  }
}
```