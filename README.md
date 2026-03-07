# 📝 CollabNote

CollabNote is a modern full-stack note-taking application that allows users to create, manage, and collaborate on notes.  
It includes features like tagging, folders, favorites, pinning, archiving, real-time updates, and collaboration.

This project is built using the **MERN Stack** (MongoDB, Express, React, Node.js).

---

# 🚀 Features

- User Authentication (JWT)
- Create, edit, delete notes
- Rich text editor
- Favorite notes ⭐
- Pin important notes 📌
- Archive notes 📦
- Folder organization
- Tag system
- Search notes
- Activity log
- Collaborator support
- Auto save
- Toast notifications
- Responsive design
- Dark / Light mode

---

# 🛠️ Tech Stack

### Frontend
- React (Vite)
- TailwindCSS
- React Router
- Axios
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Express Validator

---

# 📂 Project Structure
CollabNote
│
├── backend
│ ├── controllers
│ ├── models
│ ├── routes
│ ├── middleware
│ ├── server.js
│ └── .env
│
├── frontend
│ ├── src
│ │ ├── components
│ │ ├── pages
│ │ ├── services
│ │ ├── context
│ │ └── App.jsx
│ └── vite.config.js
│
└── README.md


---

# ⚙️ Environment Variables

Create a `.env` file inside the **backend** folder.

```
backend/.env
```

Add the following variables:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/collabnote
JWT_SECRET=your_super_secret_jwt_key