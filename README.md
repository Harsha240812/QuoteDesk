# QuoteDesk

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) quotation and pipeline tracker built to solve a practical business need: creating, tracking, filtering, exporting, and managing client quotations in one clean dashboard.

## Features
- Summary Dashboard Cards: Live totals for Total Pipeline, Approved Value, Pending (Sent) Value, and Draft Count
- Full CRUD: Create quotations, update statuses inline (Draft, Sent, Approved, Rejected), and delete with confirmation
- Search & Filter: Live search by client name or project title combined with status filtering
- Export to CSV: One-click download of filtered quotations (quotedesk-export.csv)
- Inline Feedback: Toast notifications and clear error handling

## Tech Stack
- Frontend: React.js (Vite), CSS
- Backend: Node.js, Express.js
- Database: MongoDB Atlas (Mongoose)

## Application Architecture
quotedesk-mern/
├── client/          # React + Vite SPA
│   └── src/
│       ├── components/
│       │   ├── QuoteForm.jsx
│       │   └── QuoteList.jsx
│       ├── App.jsx
│       └── App.css
└── server/          # Express + Mongoose REST API
    ├── models/
    │   └── Quote.js
    ├── routes/
    │   └── quoteRoutes.js
    └── server.js

## Setup & Run Locally

### 1. Clone the Repository
git clone https://github.com/<your-username>/quotedesk-mern.git
cd quotedesk-mern

### 2. Backend (server/)
cd server
npm install

Create a .env file inside server/:
PORT=5000
MONGO_URI=your_mongodb_connection_string

Start the backend server:
npm run dev

### 3. Frontend (client/)
cd ../client
npm install
npm run dev

Open http://localhost:5173 in your browser.

## AI Development Experience (Code0)
Used the Code0 VS Code Extension (frigga.code0) during development to accelerate scaffolding, debugging, and UI enhancements. Every suggestion was independently reviewed, tested, and verified locally.

### Code0 Development Activities
1. Backend API & Schema Structuring: Assisted in designing the Mongoose Quote schema and Express CRUD routes (/api/quotes). Verified all endpoints (GET, POST, PUT, DELETE) against MongoDB Atlas.
2. Database Connectivity Debugging: Resolved local ECONNREFUSED and querySrv DNS lookup errors by configuring MongoDB Atlas with explicit DNS servers (8.8.8.8, 1.1.1.1) in server.js.
3. Frontend Component Implementation: Built QuoteForm.jsx and QuoteList.jsx with controlled state and API integration. Verified real-time state updates and persistence across browser refreshes.
4. Dashboard & CSV Export Feature: Added live pipeline summary cards, search filtering, toast notifications, and client-side CSV export in App.jsx. Independently tested edge cases including empty states and special characters in CSV fields.
5. UI Styling & Responsiveness: Replaced Vite's default dark-mode overrides with a clean, responsive light theme in App.css. Verified layout across desktop and mobile widths.

## Known Limitations
- No user authentication or multi-tenant login (single workspace tracker)
- Inline editing of quote title/amount requires deleting and re-adding (status updates are inline)
- API base URL is configured for local development (http://localhost:5000)

## Screenshots
Add your dashboard screenshot here (e.g., ![QuoteDesk Dashboard](./screenshot.png))