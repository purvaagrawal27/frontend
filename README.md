# MPCC Connect Frontend

React frontend application for MPCC Connect management system.

## Features

- Role-based authentication (Admin, Office Bearer)
- OTP-based login
- Office bearer management
- Campaign/Task management
- Review system
- Notification system
- Responsive design with Tailwind CSS

## Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your API URL:
```
REACT_APP_API_URL=http://localhost:5000/api
```

### Running the Application

Development mode:
```bash
npm start
```

The app will open at `http://localhost:3000`

Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── components/         # Reusable components
│   ├── Layout/        # Layout components (Header, etc.)
│   ├── ProtectedRoute.jsx
│   └── LoadingSpinner.jsx
├── pages/             # Page components
│   ├── Login.jsx
│   ├── Signup.jsx
│   ├── Dashboard.jsx
│   ├── OfficeBearers/ # Office bearer pages
│   ├── Campaigns/     # Campaign pages
│   ├── Reviews/       # Review pages
│   └── Profile.jsx
├── context/           # React Context for state management
│   └── AuthContext.jsx
├── config/            # Configuration files
│   └── api.js         # Axios configuration
├── index.css          # Global styles
├── App.jsx            # Main app component
└── index.js           # Entry point
```

## Technologies Used

- React 18
- React Router v6
- Tailwind CSS
- Axios
- React Hook Form
- React Toastify
- Heroicons

## Available Pages

### Public
- `/login` - Login page
- `/signup` - Registration page

### Protected (All Users)
- `/dashboard` - Dashboard
- `/profile` - User profile
- `/my-tasks` - Office bearer tasks
- `/my-reviews` - Office bearer reviews

### Admin Only
- `/office-bearers` - Office bearers list
- `/office-bearers/create` - Create office bearer
- `/office-bearers/:id` - Office bearer details
- `/campaigns` - Campaigns list
- `/campaigns/create` - Create campaign
- `/reviews` - Reviews list
- `/reviews/create` - Create review

