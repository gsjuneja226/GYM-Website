# 💪 Elite Edge — MERN Stack Gym Website

A full-stack **Gym / Fitness** landing website built with the **MERN stack** (MongoDB, Express, React, Node.js). It features a sleek dark-themed UI, a BMI calculator, membership pricing plans, an image gallery, and a fully functional **contact form** with email dispatch (via Nodemailer) and database persistence.

---

## ✨ Features

| Feature | Description |
|---|---|
| **Hero Section** | Bold, animated landing area with key gym stats (50+ trainers, 24/7 access, 10k+ members) |
| **Workout Sessions** | Overview of training programs — Strength & Conditioning, HIIT Bootcamps, Mobility & Recovery, Endurance |
| **Image Gallery** | Responsive masonry-style gallery showcasing the gym facility |
| **Membership Pricing** | Three-tier pricing cards (Quarterly / Half-Yearly / Yearly) with feature lists |
| **BMI Calculator** | Interactive calculator — enter height, weight, and gender to get instant BMI results with health feedback |
| **Contact Form** | Sends an email via **Nodemailer** (SMTP/Gmail) and persists submissions to **MongoDB** (with a local JSON file fallback) |
| **Toast Notifications** | Real-time success/error feedback using `react-toastify` |
| **Glassmorphism UI** | Modern dark theme with glass-card effects, smooth gradients, and micro-animations |
| **Responsive Navbar** | Scroll-aware navigation bar with glassmorphism on scroll |
| **Footer** | Quick links, social media icons, and program categories |

---

## 🛠 Tech Stack

### Frontend
- **React 18** — Component-based UI
- **Vite** — Lightning-fast dev server and build tooling
- **React Router DOM** — Client-side routing
- **Axios** — HTTP requests to the backend API
- **Lucide React** — Modern icon library
- **React Toastify** — Toast notification system
- **React Spinners** — Loading indicators
- **Vanilla CSS** — Custom styling with glassmorphism, gradients, and animations

### Backend
- **Node.js** — Runtime environment
- **Express.js** — Web framework and REST API
- **Mongoose** — MongoDB object modelling (ODM)
- **Nodemailer** — SMTP email dispatch (Gmail supported)
- **CORS** — Cross-origin resource sharing
- **dotenv** — Environment variable management

---

## 📁 Project Structure

```
├── backend/
│   ├── app.js              # Express server, routes, MongoDB connection
│   ├── config.env           # Environment variables (not committed)
│   ├── package.json
│   └── utils/
│       └── sendEmail.js     # Nodemailer email utility
│
├── frontend/
│   ├── index.html           # Vite entry point
│   ├── vite.config.js       # Vite configuration
│   ├── package.json
│   ├── public/              # Static assets (images)
│   └── src/
│       ├── main.jsx         # React entry point
│       ├── App.jsx          # Root component — assembles all sections
│       ├── App.css          # Global styles & design tokens
│       └── components/
│           ├── Navbar.jsx / Navbar.css
│           ├── Hero.jsx / Hero.css
│           ├── WorkoutSessions.jsx / WorkoutSessions.css
│           ├── Gallery.jsx / Gallery.css
│           ├── Pricing.jsx / Pricing.css
│           ├── Contact.jsx / Contact.css
│           ├── BMICalculator.jsx / BMICalculator.css
│           └── Footer.jsx / Footer.css
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x — [Download](https://nodejs.org/)
- **npm** ≥ 9.x (comes with Node.js)
- **MongoDB Atlas** account *(optional — the app falls back to local JSON file storage)*
- **Gmail App Password** *(optional — needed only for email dispatch)*

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/MERN_STACK_GYM_WEBSITE.git
cd MERN_STACK_GYM_WEBSITE
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `config.env` file in the `backend/` directory:

```env
PORT=4000
FRONTEND_URL=http://localhost:5173

# MongoDB (optional — leave blank to use local file storage)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/GymDB

# SMTP / Gmail (optional — leave as-is to skip email sending)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SERVICE=gmail
SMTP_MAIL=your_gmail@gmail.com
SMTP_PASSWORD=your_app_password
```

> **📝 Note:** To generate a Gmail App Password, enable **2-Step Verification** on your Google account, then go to [App Passwords](https://myaccount.google.com/apppasswords) and create one for "Mail".

Start the backend server:

```bash
npm run dev     # Development (with nodemon auto-reload)
# or
npm start       # Production
```

The server starts on **http://localhost:4000**.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app opens on **http://localhost:5173**.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|------------|---------------------------------------------|
| `POST` | `/send/mail` | Submit a contact form message |

### Request Body (`POST /send/mail`)

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "currentWeight": 80,
  "goalWeight": 70,
  "message": "I'd like to join your gym!"
}
```

### Response

```json
{
  "success": true,
  "message": "Message Sent Successfully."
}
```

> If SMTP is not configured, the message is still saved to the database/file and the response indicates that email dispatch was skipped.

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | Backend server port (default: `4000`) |
| `FRONTEND_URL` | Yes | Frontend origin for CORS (default: `http://localhost:5173`) |
| `MONGO_URI` | No | MongoDB Atlas connection string. If absent, submissions are saved to `submissions.json` |
| `SMTP_HOST` | No | SMTP server hostname (e.g., `smtp.gmail.com`) |
| `SMTP_PORT` | No | SMTP server port (e.g., `465`) |
| `SMTP_SERVICE` | No | Email service name (e.g., `gmail`) |
| `SMTP_MAIL` | No | Sender email address |
| `SMTP_PASSWORD` | No | Email account app password |

---

## 📜 Available Scripts

### Backend (`backend/`)

| Script | Command | Description |
|---|---|---|
| Dev | `npm run dev` | Start with **nodemon** (auto-reload on file changes) |
| Start | `npm start` | Start with **node** (production) |

### Frontend (`frontend/`)

| Script | Command | Description |
|---|---|---|
| Dev | `npm run dev` | Start Vite dev server with HMR |
| Build | `npm run build` | Create optimized production build |
| Preview | `npm run preview` | Preview the production build locally |
| Lint | `npm run lint` | Run ESLint on all JS/JSX files |

---

## 🧩 Key Design Decisions

- **Graceful Degradation** — If MongoDB is unavailable, contact submissions automatically fall back to a local `submissions.json` file. If SMTP is unconfigured, the form still works and saves data.
- **Single-Page Layout** — All sections (Hero → Workouts → Gallery → Pricing → Contact → BMI) are rendered on a single page with smooth anchor-link navigation.
- **Glassmorphism Theme** — A premium dark-themed UI with glass-card effects, neon accent colors, and smooth CSS transitions throughout.

---

## 🤝 Contributing

1. **Fork** the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a **Pull Request**

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ using the MERN Stack
</p>
