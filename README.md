# PromiseApp

PromiseApp is a React web application for recording promises, tracking deadlines, and keeping a clear history of commitments that are pending, kept, or broken.

## Features

- Create, edit, and delete promises
- Add a recipient, contact details, address, category, and due date
- Mark promises as kept or broken, or reopen them
- Filter the dashboard by history, pending, kept, broken, or overdue
- View profile details and update the profile image
- Sign in or register with email and password
- Sign in or register with Google
- Automatic sign-out for expired JWT sessions

## Tech Stack

- React 19
- Vite
- React Router
- Tailwind CSS 4
- Google OAuth
- React Toastify
- JWT authentication

## Prerequisites

- Node.js 20 or newer
- npm
- A running PromiseApp backend API

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

- `VITE_BACKEND_URL` is the base URL of the backend API.
- `VITE_GOOGLE_CLIENT_ID` enables Google sign-in. It can be omitted when Google OAuth is not being used.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

The backend API must be running and configured to accept requests from the frontend URL.

## Available Scripts

- `npm run dev` starts the development server.
- `npm run build` creates a production build in `dist`.
- `npm run preview` serves the production build locally.
- `npm run lint` runs ESLint across the project.

## Project Structure

```text
src/
├── components/       Shared UI components and forms
├── context/          Authentication and application state
├── layout/           Navbar, footer, and loading UI
├── pages/            Route-level screens
├── utils/            Shared user helpers
├── App.jsx           Routes and application shell
└── main.jsx          Application entry point
```

## API Integration

The frontend uses `VITE_BACKEND_URL` for its API requests. Authentication requests use bearer JWT tokens, and the promise endpoints include create, list, update, status, and delete operations.
