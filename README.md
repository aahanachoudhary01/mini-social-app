# MiniSocial – Mini Social Media Application

MiniSocial is a full-stack social media application where users can create posts, share images, interact with other users, and manage their own posts.

## Live Demo
- **Frontend:** https://mini-social-app-kohl-iota.vercel.app/
- **Backend:** https://mini-social-app-or5o.onrender.com

## Tech Stack

**Frontend**
- React.js
- CSS
- Axios
- Vite

**Backend**
- Node.js
- Express.js
- JWT Authentication
- bcryptjs
- Multer

**Database & Storage**
- MongoDB Atlas
- Cloudinary

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Public post feed
- Create text and image posts
- Like and unlike posts
- Comment on posts
- Display usernames of likers and commenters
- Delete own posts only
- Pagination
- Responsive user interface
- Protected user actions

## Project Structure

```text
mini-social-app/
├── frontend/
│   ├── public/
│   └── src/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
│
└── README.md
```

## Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/aahanachoudhary01/mini-social-app.git
cd mini-social-app
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file with your MongoDB, JWT and Cloudinary credentials.

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Deployment

- Frontend deployed on Vercel.
- Backend deployed on Render.
- Database hosted on MongoDB Atlas.
- Images stored using Cloudinary.

## Repository

https://github.com/aahanachoudhary01/mini-social-app