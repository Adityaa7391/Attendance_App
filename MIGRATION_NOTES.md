# Migration Notes — Node 24 + Expo SDK 54

## Changes Made

### Frontend (React Native / Expo)

| Package | Old Version | New Version | Reason |
|---------|------------|-------------|--------|
| `expo` | ~50.0.0 | ~54.0.0 | SDK upgrade |
| `react` | 18.2.0 | 18.3.1 | Expo 54 requirement |
| `react-native` | 0.73.2 | 0.76.7 | Expo 54 requirement |
| `expo-status-bar` | ~1.11.1 | ~2.0.0 | Expo 54 compatible |
| `@react-navigation/native` | ^6.1.9 | ^7.0.0 | RN 0.76 compatible |
| `@react-navigation/native-stack` | ^6.9.17 | ^7.2.0 | RN 0.76 compatible |
| `@react-navigation/bottom-tabs` | ^6.5.11 | ^7.2.0 | RN 0.76 compatible |
| `@react-native-async-storage/async-storage` | 1.21.0 | 2.1.2 | Expo 54 compatible |
| `react-native-safe-area-context` | 4.8.2 | 4.14.0 | Expo 54 compatible |
| `react-native-screens` | ~3.29.0 | ~4.4.0 | Expo 54 compatible |
| `react-native-gesture-handler` | ❌ missing | ~2.20.2 | **Required** for RN Navigation v7 |
| `react-native-vector-icons` | ^10.0.3 | ❌ removed | Use `@expo/vector-icons` instead (already used in code) |

**Other frontend changes:**
- `package.json` → `"main"` changed from `"expo-router/entry"` to `"expo/AppEntry"` (this app uses React Navigation, not Expo Router)
- `App.js` → Wrapped with `GestureHandlerRootView` (required by React Navigation v7 + RN 0.76)
- `app.json` → Added with `sdkVersion: "54.0.0"`
- `@babel/core` updated to `^7.25.0`

### Backend (Node.js / Express)

| Package | Old Version | New Version |
|---------|------------|-------------|
| `express` | ^4.18.2 | ^4.21.2 |
| `dotenv` | ^16.3.1 | ^16.4.7 |
| `mongoose` | ^8.0.3 | ^8.9.5 |
| `nodemon` | ^3.0.2 | ^3.1.9 |

**Other backend changes:**
- `package.json` → Added `"engines": { "node": ">=20.0.0" }` 
- `server.js` → Added `unhandledRejection` and `uncaughtException` handlers (Node 24 exits process on unhandled rejections by default)
- `server.js` → Added global Express error handler middleware
- `authMiddleware.js` → Used optional chaining (`?.`) for cleaner Node 24 style

## Setup Instructions

### Backend
```bash
cd backend
npm install
# Copy .env and set MONGO_URI, JWT_SECRET, PORT
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npx expo start
```

## Notes
- Node 24 makes `unhandledRejection` crash the process by default — the new handlers ensure clean exits with proper logging.
- `react-native-vector-icons` was removed since the codebase already uses `@expo/vector-icons` exclusively.
- `GestureHandlerRootView` must wrap the entire app at the root level for React Navigation v7 to work correctly on RN 0.76.
