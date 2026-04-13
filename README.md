# StockRiskAI — Quick Start Guide

AI-powered fundamental stock risk assessment platform.

---

## Prerequisites

Install these before starting:

- [Node.js v18+](https://nodejs.org/)
- [Python 3.10+](https://www.python.org/)
- [MySQL](https://dev.mysql.com/downloads/) running on port 3306

---

## 1 — Install Dependencies

Open **3 separate terminals** in the project root.

**Terminal 1 — Server:**
```bash
cd server
npm install
```

**Terminal 2 — Client:**
```bash
cd client
npm install
```

**Terminal 3 — ML Service:**
```bash
cd ml-service
pip install -r requirements.txt
```

---

## 2 — Configure Environment

### `server/.env`
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=gk$1
DB_NAME=stockriskai
JWT_SECRET=your_secret_key
ML_SERVICE_URL=http://localhost:5001
FIREBASE_PROJECT_ID=fundamental-analysis-57dd1
```

### `ml-service/.env`
```env
ML_PORT=5001
FMP_API_KEY=Yx06tYhsykfe9l3AbyIOSZba82Vt3i0v
```

---

## 3 — Run All 3 Services

Run each in its own terminal:

**Terminal 1 — API Server (Port 5000):**
```bash
cd server
node --watch server.js
```

**Terminal 2 — Frontend (Port 5173):**
```bash
cd client
npm run dev
```

**Terminal 3 — ML Service (Port 5001):**
```bash
cd ml-service
python app.py
```

---

## 4 — Open the App

👉 **http://localhost:5173**

1. Register a new account or sign in with Google
2. Search any stock (e.g. `AAPL`, `TSLA`, `RELIANCE.BO`)
3. Click **Analyze** to get AI risk assessment

---

## Supported Stocks

| Market | Example Tickers |
|--------|----------------|
| 🇺🇸 US (NYSE/NASDAQ) | `AAPL` `MSFT` `TSLA` `GOOGL` `NVDA` |
| 🇮🇳 India (BSE) | `RELIANCE.BO` `TCS.BO` `INFY.BO` |
| 🇮🇳 India (NSE) | `RELIANCE.NS` `TCS.NS` `WIPRO.NS` |

> ⚠️ **First load for Indian stocks takes ~40 seconds** (fetches from Yahoo Finance fallback)

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| MySQL connection error | Make sure MySQL is running; check password in `server/.env` |
| ML service not responding | Run `python app.py` in `ml-service/` folder |
| Port already in use | Kill process on port or change port in `.env` |
| "Risk analysis failed" | Ensure all 3 services are running simultaneously |
