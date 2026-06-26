# ApexCRM | Modern Full Stack Client Lead Management System

ApexCRM is a production-quality, responsive Client Lead Management System (Mini CRM) designed with a premium SaaS appearance. It features secure admin JWT authentication, interactive analytics dashboards, complete leads CRUD management (with search, multi-field filtering, sorting, and pagination), a chronological activity timeline tracker, and data utilities (CSV Import/Export).

## 🚀 Key Features

- **JWT Authentication**: Protected administrative dashboard routes and API endpoints. High-security bcrypt password hashing.
- **Analytics Hub**: Visually stunning dashboard utilizing **Recharts** displaying total/new/contacted/converted/lost counts, monthly growth charts, source acquisition bars, status distributions, and conversion ratios.
- **Leads Manager**: Multi-faceted filter selectors (status, source, priority), regex-powered text search, descending creation date order sorting, paginated responsive table, and card decks.
- **Timeline & Follow-ups**: Chronological log tracker for lead notes, follow-up events, and system audit actions.
- **CSV Data Utilities**: Fast local CSV exports and client-side mapped CSV imports supporting templates or paste functions.
- **Dual-Mode Aesthetics**: Premium Glassmorphism styling with seamless dark and light mode toggle.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React.js (Vite compiler)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM (v6)
- **Forms**: React Hook Form
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Notifications**: React Toastify

### Backend
- **Server**: Node.js & Express.js
- **Database**: MongoDB & Mongoose
- **Security**: JWT & bcryptjs
- **Validation**: Express Validator
- **Variable Sync**: Dotenv & CORS

---

## 📁 Folder Structure

```text
mini-crm/
├── backend/
│   ├── config/          # DB connection configurations
│   ├── controllers/     # Route logic engines (Auth, Leads, Stats)
│   ├── middleware/      # Auth security check & input validation chains
│   ├── models/          # Mongoose Schemas (Admin, Lead, FollowUp, ActivityLog)
│   ├── routes/          # Express route bindings
│   ├── utils/           # Seeder tools
│   ├── .env             # Server variables
│   └── server.js        # Main api setup entrypoint
│
└── frontend/
    ├── src/
    │   ├── components/  # Modals, statistics cards, and CSV widgets
    │   ├── context/     # Global state engines (Auth, Theme)
    │   ├── layouts/     # Sidebars & top bars
    │   ├── pages/       # Login, Dashboard, Leads list, Lead Details, Analytics
    │   ├── services/    # Axios API client
    │   ├── App.jsx      # Navigation routers
    │   ├── index.css    # Tailwind base styles and glassmorphic designs
    │   └── main.jsx     # React entrypoint
    ├── index.html       # Web template with SEO tags
    └── tailwind.config.js
```

---

## ⚙️ Installation & Configuration

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or a remote Atlas connection string)

### 1. Database & Server Setup
Open a terminal in the `backend` directory:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder based on `.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mini-crm
JWT_SECRET=supersecretkeyforanticrmdevelopment
JWT_EXPIRES_IN=7d
```

### 2. Seed Admin and Leads
To pre-populate the CRM with default admin credentials and diverse mock leads (to view graphs, growth logs, and filters immediately):
```bash
npm run seed
```
*Creates default admin credentials:*
- **Email**: `admin@crm.com`
- **Password**: `AdminPassword123!`

### 3. Launch Backend Dev Server
```bash
npm run dev
```
The backend server will launch at `http://localhost:5000`.

### 4. Client Portal Setup
Open a new terminal window in the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
The React development portal will launch at `http://localhost:5173`. Open this URL in your web browser.

---

## 🔌 API Endpoints Summary

### Authentication (Public & Protected)
- `POST /api/auth/login` - Authenticate admin & generate JWT token.
- `GET /api/auth/me` - Retrieve authenticated admin metadata.

### Leads Operations (Protected)
- `GET /api/leads` - Search, filter, and paginate leads.
- `GET /api/leads/:id` - Fetch single lead data and chronological timeline.
- `POST /api/leads` - Add a new lead (checks for duplicate emails).
- `PUT /api/leads/:id` - Update lead fields (logs status/priority audits).
- `DELETE /api/leads/:id` - Delete lead and associated notes history.
- `POST /api/leads/:id/note` - Log follow-up activity note & next schedules.

### Data Utilities (Protected)
- `POST /api/leads/import` - Bulk parse and import arrays of lead records.
- `GET /api/leads/export` - Export lead registers to CSV downloadable streams.

### Dashboards (Protected)
- `GET /api/dashboard` - Aggregate status totals, source charts, and growth.
