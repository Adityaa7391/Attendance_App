# AttendX — Attendance Manager App

A full-featured attendance tracking app for Students and Employees.

## Features
- 🔐 Register / Login / Forgot Password (with show/hide password)
- 👨‍🎓 Student & Employee modes
- 📅 Date-wise attendance marking (Present / Absent / Holiday)
- 📊 Stats: Total Days, Present, Absent, Percentage
- 🎯 Target % tracking + "X consecutive days needed" calc
- 📆 Calendar view with color-coded dates
  - 🟢 Green = Present
  - 🔴 Red = Absent
  - ⚫ Black = Sunday (auto)
  - 🌑 Dark = Holiday (won't count in totals)
- 📚 Subject-wise tracking (for college lectures)
- 📈 Monthly report with bar charts
- 🌙 Dark Mode / Light Mode
- 🏢 Employee mode with org/department fields
- 🔒 Logout

## Tech Stack
- **Frontend**: React Native + Expo
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT

---

## ⚙️ SETUP INSTRUCTIONS

### Prerequisites
- Node.js (v18+) — https://nodejs.org
- MongoDB installed locally OR MongoDB Atlas account
- Expo Go app on your phone (from App Store / Play Store)
- npm or yarn

---

## 🖥️ BACKEND SETUP

```bash
# 1. Go to backend folder
cd attendance-app/backend

# 2. Install dependencies
npm install

# 3. Configure environment (edit .env file)
# Change MONGO_URI if using Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/attendance_manager

# 4. Start the backend server
npm run dev
# OR for production:
npm start
```

Server will run on: http://localhost:5000

---

## 📱 FRONTEND SETUP

```bash
# 1. Go to frontend folder
cd attendance-app/frontend

# 2. Install dependencies
npm install

# 3. ⚠️ IMPORTANT — Change API URL for your WiFi:
# Edit: src/utils/apiConfig.js
# Replace 192.168.1.100 with YOUR computer's local IP

# How to find your IP:
# Windows: Run 'ipconfig' → look for IPv4 Address
# Mac/Linux: Run 'ifconfig' → look for inet under en0

# Example:
# const API_BASE_URL = 'http://192.168.43.100:5000/api';

# 4. Start Expo
npx expo start

# 5. Scan QR code with Expo Go app on your phone
# OR press 'a' for Android emulator
# OR press 'i' for iOS simulator
```

---

## 🌐 Changing WiFi / Network

Every time you switch WiFi, update **ONE file**:

```
frontend/src/utils/apiConfig.js
```

Change the IP to your new IP address. The port (5000) stays the same.

---

## 📦 MongoDB Setup Options

### Option 1: Local MongoDB
```bash
# Install MongoDB: https://www.mongodb.com/try/download/community
# Start MongoDB service:
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# .env already configured for local:
MONGO_URI=mongodb://localhost:27017/attendance_manager
```

### Option 2: MongoDB Atlas (Cloud - Free)
1. Go to https://cloud.mongodb.com
2. Create free cluster
3. Get connection string
4. Update .env:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/attendance_manager
```

---

## 📁 Project Structure

```
attendance-app/
├── backend/
│   ├── src/
│   │   ├── controllers/   # Business logic
│   │   ├── models/        # MongoDB schemas
│   │   ├── routes/        # API endpoints
│   │   ├── middleware/    # JWT auth middleware
│   │   └── server.js      # Entry point
│   ├── .env               # Configuration
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── screens/
    │   │   ├── auth/      # Login, Register, ForgotPassword
    │   │   └── main/      # Home, Calendar, Report, Subjects, Profile
    │   ├── context/       # AuthContext, ThemeContext
    │   ├── navigation/    # Stack & Tab navigators
    │   └── utils/         # API calls, config
    ├── App.js
    └── package.json
```

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Reset password |
| GET | /api/auth/me | Get current user |
| PUT | /api/profile/update | Update profile |
| PUT | /api/profile/password | Change password |
| GET | /api/subjects | Get all subjects |
| POST | /api/subjects | Create subject |
| PUT | /api/subjects/:id | Update subject |
| DELETE | /api/subjects/:id | Delete subject |
| GET | /api/attendance | Get attendance (month filter) |
| GET | /api/attendance/all | Get all attendance |
| GET | /api/attendance/stats | Get stats |
| GET | /api/attendance/monthly-report | Monthly breakdown |
| POST | /api/attendance/mark | Mark attendance |
| DELETE | /api/attendance/:id | Delete record |

---

## ❓ Troubleshooting

**"Network Error" on phone?**
→ Make sure phone and PC are on same WiFi
→ Check IP in apiConfig.js matches your PC's IP
→ Make sure backend server is running

**MongoDB connection failed?**
→ Make sure MongoDB service is running
→ Check MONGO_URI in .env file

**Expo not scanning QR?**
→ Use "tunnel" mode: `npx expo start --tunnel`
→ Install @expo/ngrok: `npm i -g @expo/ngrok`
