# Ticketing Complaint Management System — Frontend

## Stack
- React 18, React Router v6
- Axios, react-hot-toast, react-icons, recharts

## Setup & Run

```bash
npm install
npm start
```

Runs on: http://localhost:3000

## Default Credentials (from backend seeder)
| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |
| Agent | agent    | agent123  |

## Pages
| Route | Access | Description |
|-------|--------|-------------|
| / | Public | Landing page |
| /submit-ticket | Public | Submit complaint |
| /track | Public | Track by ticket number |
| /login | Public | Staff login |
| /register | Public | New staff register |
| /dashboard | Auth | Stats dashboard |
| /tickets | Auth | All tickets list |
| /tickets/:id | Auth | Ticket detail + notes |
| /users | Admin only | User management |
