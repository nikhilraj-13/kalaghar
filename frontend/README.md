# Kalaghar Frontend

React Native (Expo SDK 58, Expo Router, JavaScript) mobile app for buyers and artisans on the Kalaghar marketplace.

## Folder Structure

```
frontend/
├── app/            # Expo Router file-based routes & layouts
├── assets/         # Static assets
├── components/     # Reusable UI primitives & header controls
├── constants/      # Theme palette, categories, and API config (config.js)
├── context/        # React Context for auth session & cart state
├── data/           # Static marketplace & demo account definitions
├── hooks/          # Custom hooks (useDebounce)
├── services/       # HTTP API client (api.js)
├── utils/          # Currency formatting & form validators
├── .env.example
├── app.json
├── eslint.config.js
├── jsconfig.json
└── package.json
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the backend URL in [`constants/config.js`](./constants/config.js) (or set `EXPO_PUBLIC_API_URL` in `.env`):

   - **Android emulator:** `http://10.0.2.2:3000`
   - **iOS simulator / Expo Web:** `http://localhost:3000`
   - **Real phone (Expo Go):** auto-detected from Expo Go `hostUri` (`http://<LAN_IP>:3000`), or set `EXPO_PUBLIC_API_URL` in `.env` / `BASE` in `constants/config.js` to your deployed URL. Both your phone and computer must be on the same Wi-Fi network, and the backend must listen on `0.0.0.0:3000`.

## Running with Expo Go

```bash
npm start
```

- Scan the QR code with **Expo Go** on Android or the Camera app on iOS.
- Press `a` for Android emulator, `i` for iOS simulator, or `w` for web preview.

## Scripts

- `npm start` — Start Expo dev server
- `npm run android` — Launch on Android emulator
- `npm run ios` — Launch on iOS simulator
- `npm run web` — Launch in web browser
