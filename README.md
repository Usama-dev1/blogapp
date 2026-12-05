# BlogApp — Fullstack Serverless Blog

A fullstack blog platform built with **React + Vite + Tailwind CSS** on the frontend and **Express.js + AWS DynamoDB + AWS Lambda** on the backend, designed to run on the **Always Free** cloud tier.

---

## Architecture

```
[ React + Vite (Vercel) ]
           │  HTTPS (REST API + JWT / httpOnly Cookies)
           ▼
[ Express.js via serverless-http (AWS Lambda Function URL) ]
           │  AWS SDK v3 (DynamoDBDocumentClient)
           ▼
[ AWS DynamoDB (5 Tables + EmailIndex GSI) ]
```

---

## Concepts & Tech Stack

### Frontend (`frontend/`)
- **React 19 + Vite + Tailwind CSS v4** — Fast SPA build with custom editorial typography (`Inter` + `Source Serif 4`) and responsive layouts.
- **State Management** — React Context + `useReducer` (`auth`, `post`, `category`, `comment`, `like`).
- **Axios Interceptors (`src/services/interceptors.js`)** — Automatic access token injection, silent `401` refresh-token retry queue, and DynamoDB ID normalization (`postId` → `_id`).
- **Role-Based Access Control (RBAC)** — Separate views and permissions for `user`, `admin`, and `super_admin` (`ProtectedRoute`).

### Backend (`backend/`)
- **Express 5 + `serverless-http`** — Runs locally with `node server.js` and deploys seamlessly to **AWS Lambda** via `lambda.js`.
- **AWS DynamoDB (`@aws-sdk/lib-dynamodb`)** — Serverless NoSQL persistence across 5 tables (`blog_users`, `blog_posts`, `blog_categories`, `blog_comments`, `blog_likes`) with `EmailIndex` GSI for fast email lookups and composite keys (`${postId}#${userId}`) for unique likes.
- **Authentication & Security** — JWT access & refresh tokens, `httpOnly` refresh cookies, `bcryptjs` password hashing, and **Zod** request validation.
- **Clean Architecture** — Separated into `routes/`, `controllers/`, `models/`, `middleware/`, `validators/`, and `config/`.

---

## Project Structure

```
blog-project/
├── backend/
│   ├── lambda.js             # AWS Lambda handler (serverless-http)
│   ├── server.js             # Local Express server entrypoint
│   └── src/
│       ├── app.js            # Express app & route mounting
│       ├── config/           # Environment config & DynamoDB DocumentClient
│       ├── controllers/      # Auth, posts, categories, comments, likes, superAdmin
│       ├── middleware/       # JWT auth guard & Zod validator
│       ├── models/           # DynamoDB data access helpers
│       ├── routes/           # Express routers (/api/auth, /api/post, /api/categories)
│       ├── utils/            # Token hashing & user sanitization
│       └── validators/       # Zod schemas
└── frontend/
    ├── src/
    │   ├── components/       # Auth forms, posts, comments, dashboard, modals
    │   ├── context/          # React Context providers
    │   ├── hooks/            # Custom hooks (useAuth, usePostHook, etc.)
    │   ├── layouts/          # MainLayout & UserDashboardLayout
    │   ├── pages/            # HomePage2, PostDetailsPage, UserDashboardPage
    │   ├── reducers/         # State reducers
    │   └── services/         # Axios instance, interceptors & API calls
    └── vite.config.js
```

---

## Local Setup

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
NODE_ENV=development
PORT=3000
CLIENT_URL=http://localhost:5173
ACCESS_TOKEN_SECRET=your_access_secret
REFRESH_TOKEN_SECRET=your_refresh_secret
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
```
Start the backend:
```bash
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api
```
Start the frontend:
```bash
npm run dev
```

---

## Deployment Guide (Always Free Tier)

### 1. Database — AWS DynamoDB
Create 5 tables in your AWS region (e.g. `ap-southeast-2`):
- `blog_users` — Partition key: `userId` (String) + GSI `EmailIndex` on `email` (String)
- `blog_posts` — Partition key: `postId` (String)
- `blog_categories` — Partition key: `categoryId` (String)
- `blog_comments` — Partition key: `commentId` (String)
- `blog_likes` — Partition key: `likeId` (String)

*(Use **Provisioned** capacity ≤ 25 RCU / 25 WCU total to stay 100% within the Always Free tier.)*

### 2. Backend — AWS Lambda
1. Package `backend/` (`src/`, `node_modules/`, `package.json`, `lambda.js`) into `lambda.zip`.
2. Create a **Node.js 22.x** Lambda function, upload `lambda.zip`, and set **Handler** to `lambda.handler`.
3. Ensure the Lambda execution role has DynamoDB permissions.
4. Set **Environment variables**: `NODE_ENV=production`, `PORT=3000`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, and `CLIENT_URL=<your-vercel-url>`.
5. Enable a **Function URL** with Auth type `NONE`.

### 3. Frontend — Vercel
1. Import this repository in **Vercel**.
2. Under **Project Settings → General → Root Directory**, set it to **`frontend`**.
3. Set `VITE_API_URL` (as a **Config** variable) to `https://<your-lambda-url>/api`.
4. Deploy!
