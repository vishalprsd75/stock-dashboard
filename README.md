# StockFolio - Modern Stock Portfolio Tracker

StockFolio is a full-stack, responsive web application for tracking and managing virtual stock portfolios. Built with the MERN stack (MongoDB, Express, React, Node.js), it provides real-time simulation, beautiful interactive charts, and both User and Admin dashboards.

## Features

### User Features
- **Interactive Dashboard:** View total investment, current value, wallet balance, and overall profit/loss.
- **Holdings Management:** Track current holdings with individual stock performance, interactive 30-day history charts, and profit/loss indicators.
- **Stock Market simulation:** View available stocks and their current values.
- **Wallet & Withdrawals:** Manage virtual wallet balance and request withdrawals.
- **Notifications:** Receive alerts for deposits, withdrawals, and stock purchases.
- **Profile Management:** Manage personal details and change passwords.

### Admin Features
- **Global Dashboard:** View platform statistics including total users, total system investment, and total withdrawals.
- **User Management:** View all registered users, their balances, and active portfolios.
- **Stock Management:** Add, edit, and manually update stock prices and 30-day price history for realistic chart rendering.
- **Withdrawal Requests:** Approve or reject user withdrawal requests.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, Chart.js, React Router, Axios
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JSON Web Tokens (JWT), bcryptjs

## Local Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd stock-dashboard
   ```

2. **Backend Setup:**
   ```bash
   cd server
   npm install
   ```
   - Create a `.env` file in the `server` directory using `.env.example` as a template. You will need a valid `MONGO_URI`.
   - Seed the database with demo data:
     ```bash
     npm run seed
     ```
   - Start the backend server:
     ```bash
     npm run dev
     ```

3. **Frontend Setup:**
   ```bash
   cd client
   npm install
   ```
   - Start the Vite development server:
     ```bash
     npm run dev
     ```

## Demo Accounts (Generated via Seed)
- **Admin:** `admin@gmail.com` / `admin123`
- **User:** `rahul@gmail.com` / `123456`

## Deployment Guidelines

### Deploying the Backend (Render / Heroku)
1. Push the repository to GitHub.
2. In your hosting platform (e.g., Render), create a new Web Service pointing to the `server` directory.
3. Set the Build Command: `npm install`
4. Set the Start Command: `npm start` (Make sure `start` script is `"node server.js"` in `server/package.json`).
5. Add all Environment Variables (`MONGO_URI`, `JWT_SECRET`, etc.) to the hosting platform.

### Deploying the Frontend (Vercel / Netlify)
1. In Vercel, import your GitHub repository.
2. Set the Root Directory to `client`.
3. Framework Preset: `Vite`.
4. Build Command: `npm run build`.
5. Add the Environment Variable: `VITE_API_URL` pointing to your deployed Backend URL (e.g., `https://my-backend.onrender.com/api`).
6. Deploy!
