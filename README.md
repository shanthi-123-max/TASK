# SocialApp — Mini Social Post Application

A full-stack social media application built with React.js, Node.js, Express, and MongoDB. Users can create accounts, post text/images, like posts, and comment — inspired by the TaskPlanet social feed UI.

---

## Features

- **Authentication** — Signup & login with JWT (7-day expiry)
- **Create Posts** — Text, image, or both (max 5MB image)
- **Public Feed** — All posts visible with pagination (10 per page)
- **Like System** — Toggle likes with instant optimistic UI updates
- **Comments** — Add comments with real-time UI update
- **Feed Filters** — All Posts, For You, Most Liked, Most Commented
- **Responsive** — Works on mobile and desktop

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Material UI v5 |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT + bcryptjs |
| File Upload | Multer |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Date Formatting | date-fns |

---

## Project Structure

```
socialapp/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (username, email, password)
│   │   └── Post.js          # Post schema (text, imageUrl, likes, comments)
│   ├── routes/
│   │   ├── auth.js          # POST /api/auth/signup, /login
│   │   └── posts.js         # GET/POST /api/posts, like, comment
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── uploads/             # Uploaded images (gitignored)
│   ├── server.js            # Entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── axios.js         # Axios instance with interceptors
    │   ├── context/
    │   │   └── AuthContext.js   # Global auth state
    │   ├── components/
    │   │   ├── Navbar.js        # Top navigation bar
    │   │   ├── CreatePost.js    # Post creation form
    │   │   ├── PostCard.js      # Individual post card
    │   │   ├── CommentSection.js # Collapsible comments
    │   │   └── ProtectedRoute.js # Auth guard
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Signup.js
    │   │   └── Feed.js          # Main social feed
    │   ├── App.js
    │   └── index.js
    ├── vercel.json
    └── package.json
```

---

## Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier) OR local MongoDB

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/socialapp.git
cd socialapp
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/socialapp
JWT_SECRET=your_random_secret_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev   # development (nodemon)
npm start     # production
```

Backend runs on: `http://localhost:5000`

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
```

Edit `.env`:
```
REACT_APP_API_URL=http://localhost:5000
```

Start the frontend:
```bash
npm start
```

Frontend runs on: `http://localhost:3000`

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new user |
| POST | /api/auth/login | Login user |

### Posts
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/posts?page=1&limit=10 | No | Get paginated feed |
| POST | /api/posts | Yes | Create post (multipart/form-data) |
| PUT | /api/posts/:id/like | Yes | Toggle like on post |
| POST | /api/posts/:id/comment | Yes | Add comment to post |

---

## Deployment

### Step 1: MongoDB Atlas
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster → Database → Connect → Get connection string
3. Replace `<password>` in the connection string with your DB user password

### Step 2: Deploy Backend to Render
1. Go to [render.com](https://render.com) → New → Web Service
2. Connect your GitHub repo → select the `backend` folder as root directory
3. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add Environment Variables:
   - `MONGODB_URI` = your Atlas connection string
   - `JWT_SECRET` = any random 32+ char string
   - `FRONTEND_URL` = your Vercel URL (add after step 3)
5. Deploy → copy your Render URL (e.g. `https://socialapp-backend.onrender.com`)

### Step 3: Deploy Frontend to Vercel
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo → set Root Directory to `frontend`
3. Add Environment Variable:
   - `REACT_APP_API_URL` = your Render backend URL
4. Deploy → copy your Vercel URL
5. Go back to Render → update `FRONTEND_URL` with your Vercel URL → Redeploy

---

## Demo Credentials

After first run, sample data is seeded automatically:

| Email | Password |
|-------|----------|
| demo@taskplanet.com | password123 |
| nitin@taskplanet.com | password123 |

---

## Database Collections

Only **2 collections** used as required:

### users
```json
{
  "_id": "ObjectId",
  "username": "string",
  "email": "string",
  "password": "string (bcrypt hashed)",
  "avatar": "string | null",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### posts
```json
{
  "_id": "ObjectId",
  "author": { "_id": "ObjectId", "username": "string", "avatar": "string | null" },
  "text": "string | null",
  "imageUrl": "string | null",
  "likes": [{ "userId": "ObjectId", "username": "string" }],
  "comments": [{ "userId": "ObjectId", "username": "string", "text": "string", "createdAt": "Date" }],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## Built With ❤️ by AutomateX

Submitted for 3W Full Stack Internship — Task 1: Mini Social Post Application
