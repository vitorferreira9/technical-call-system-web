# Technical Call System — Web Dashboard

Web dashboard for the Technical Call System: requesters open and follow up on support tickets, and the admin manages tickets and users.

> This is the **frontend**. The REST API lives in [backend-technical-call-system](https://github.com/vitorferreira9/backend-technical-call-system).
> **🔗 Live demo: [technical-call-system.vercel.app](https://technical-call-system.vercel.app)**

## ✨ Features

### For requesters
- Open new tickets with department, category and priority
- Follow up on their own tickets in **My tickets** (`/meus-chamados`), with a detail page per ticket
- Edit their profile

### For the admin
- **Dashboard** with an overview of the tickets
- **Tickets** table (`/chamados`) with sorting, filtering and a right-click context menu
- Update ticket status (Open → In progress → Done, or Overdue) and record a solution
- **Users** management (`/usuarios`): create, edit and remove requesters

### Across the app
- JWT authentication, with protected routes per role (`admin` / `solicitante`)
- Validated forms with React Hook Form + Zod
- Light and dark themes
- Toast notifications and confirmation dialogs

## 🚀 Tech stack

- [Next.js 15](https://nextjs.org) (App Router, Turbopack) + React 19 + TypeScript
- [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) (Radix UI primitives)
- [TanStack Table](https://tanstack.com/table) for data tables
- [React Hook Form](https://react-hook-form.com) + [Zod](https://zod.dev) for forms
- [Axios](https://axios-http.com) for API calls, with a token interceptor
- [next-themes](https://github.com/pacocoursey/next-themes), [Sonner](https://sonner.emilkowal.ski), [date-fns](https://date-fns.org) and [Lucide](https://lucide.dev)

## ⚙️ Getting started

### 1. Run the API

Start [backend-technical-call-system](https://github.com/vitorferreira9/backend-technical-call-system) first. In development, the dashboard expects it at `http://localhost:5000/api`, so set `PORT=5000` in the API's `.env`.

### 2. Install and run the dashboard

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production

In production, the API URL comes from an environment variable:

```env
NEXT_PUBLIC_API_URL=https://your-api.example.com/api
```

```bash
npm run build
npm start
```

## 📋 Scripts

| Command         | Description                        |
| :-------------- | :--------------------------------- |
| `npm run dev`   | Development server with Turbopack  |
| `npm run build` | Production build                   |
| `npm start`     | Serves the production build        |
| `npm run lint`  | Runs ESLint                        |

## 📁 Project structure

```
src/
├── app/                 # Routes (App Router)
│   ├── login/           # Sign in
│   ├── dashboard/       # Overview
│   ├── chamados/        # All tickets (admin) + ticket details
│   ├── meus-chamados/   # Requester's tickets + ticket details
│   ├── usuarios/        # User management (admin)
│   └── perfil/          # Profile
├── components/
│   ├── data-tables/     # Tickets and users tables (TanStack Table)
│   ├── modals/          # Create/edit ticket and user, solution, confirm dialogs
│   ├── context-menus/   # Right-click actions for tables
│   ├── layout/          # App layout, header, sidebar, protected route
│   ├── providers/       # Auth provider
│   └── ui/              # shadcn/ui components
├── hooks/               # useAuth
├── services/            # API client and per-resource services
├── types/               # Shared types
└── utils/               # Auth, badge and error helpers
```
