# 📚 BookNook — Community Online Library & Book Borrowing Platform

[![Live Site](https://img.shields.io/badge/Live_Demo-Visit_BookNook-f97316?style=for-the-badge&logo=vercel&logoColor=white)](http://localhost:3000)
[![API Server](https://img.shields.io/badge/API_Server-Express_&_MongoDB-16a34a?style=for-the-badge&logo=node.js&logoColor=white)](http://localhost:8000)

**Live Website:** [http://localhost:3000](http://localhost:3000) *(Replace with your deployed Vercel URL once published)*  
**Backend API:** [http://localhost:8000](http://localhost:8000) *(Replace with your deployed server URL once published)*

**BookNook** is a calm, community-first full-stack online library platform where readers can explore books across genres, contribute new titles to the shared shelf, borrow available copies with custom return dates, and manage their active loans seamlessly.

---

## 🖼️ Application Screenshots

| Home Page & Hero Carousel | All Books Catalog & Search |
| :---: | :---: |
| ![Home Page](./screenshots/home.png) | ![All Books](./screenshots/all-books.png) |

| Book Details & Borrow Flow | My Borrows (Active Reading Shelf) |
| :---: | :---: |
| ![Book Details](./screenshots/book-details.png) | ![My Borrows](./screenshots/my-borrows.png) |

> **Note:** Create a `screenshots/` folder in your project root and save your 4 screenshots as `home.png`, `all-books.png`, `book-details.png`, and `my-borrows.png` (or replace the paths above with your image URLs).

---

## ✨ Core Features

- **Hybrid Authentication & Route Security:** Integrates **Better Auth** for seamless session management on the frontend alongside custom **JWT (`Bearer`)** token synchronization and `verifyJWT` middleware on the Express backend.
- **Atomic Stock & Double-Borrow Prevention:**
  - Automatically decrements `availableCopies` (`$inc: -1`) when a book is borrowed and increments (`$inc: +1`) when returned.
  - Prevents users from borrowing duplicate copies of the same book while an active loan exists.
- **RESTful API Architecture:** Cleanly structured Express endpoints with MongoDB `ObjectId` validation, query filtering, sorting, and standardized error responses.
- **Protected Member Dashboard:** Client-side `ProtectedRoute` guards ensure private routes (`/add-book`, `/my-books`, `/my-borrows`) are only accessible to authenticated readers.

---

## 🧭 What Users Can Experience

1. **Discover & Filter Books (`/books`):**
   - Browse the full community library catalog with real-time search by **book title** or **author**, filter by **category** (`Fiction`, `Science`, `History`, `Kids`, etc.), and sort by **newest arrivals**.
2. **Explore Featured Shelves (`/`):**
   - Experience an interactive full-width hero carousel (`Swiper` with fade transitions and autoplay) and quick-access highlight cards.
3. **Inspect Details & Borrow Copies (`/books/[id]`):**
   - View book descriptions, availability status, and contributor info, then borrow a copy with an automatic or custom return date.
4. **Contribute & Manage Personal Books (`/add-book`, `/my-books`):**
   - Add new books to the shared library with cover image, category, description, and total copies, and update or remove your own contributed titles anytime.
5. **Track & Return Active Borrows (`/my-borrows`):**
   - View your active reading shelf with borrow/return dates and return books with a single click—immediately restoring stock for other readers.
6. **Responsive Theme & Instant Feedback:**
   - Enjoy a mobile-first dark/light interface with clear toast notifications (`react-hot-toast`) for every action.

---

## 🛠️ Technologies Used

### Frontend (`client-side`)
1. **Next.js (App Router & Turbopack)** — Full-stack React framework for routing and rendering
2. **React & TypeScript** — Modular, type-safe UI components and state management
3. **Tailwind CSS** — Mobile-first responsive styling and design system
4. **shadcn/ui & `lucide-react`** — Accessible UI primitives and crisp iconography
5. **Swiper** — Hero banner carousel with autoplay and fade transitions
6. **Better Auth (`better-auth/react` & `jwtClient`)** — Session authentication and client auth hooks
7. **`react-hot-toast`** — Real-time user feedback notifications

### Backend (`server-side`)
8. **Node.js & Express.js** — RESTful API server and middleware routing
9. **MongoDB (Native `mongodb` Driver)** — NoSQL database persistence with atomic `$inc` updates
10. **`jsonwebtoken`** — JWT generation (`/api/jwt`) and `verifyJWT` route protection
11. **`cors` & `dotenv`** — Cross-origin security and environment configuration

### Tools & Deployment
12. **Git & GitHub** — Version control and repository management
13. **Vercel** — Frontend hosting and continuous deployment

---

## 📁 Project Structure

```text
booknook/
├── client-side/                  # Next.js Frontend
│   └── my-app/
│       ├── src/
│       │   ├── app/              # App Router pages (Home, Books, Add Book, My Books, My Borrows)
│       │   ├── components/
│       │   │   ├── home/         # BannerSlider & landing page sections
│       │   │   ├── shared/       # Navbar, Footer, ProtectedRoute
│       │   │   └── ui/           # Reusable UI components (Button, etc.)
│       │   └── lib/
│       │       ├── api.ts        # Backend API base URL configuration
│       │       ├── auth-client.ts# Better Auth client, syncJwtToken & authFetch
│       │       └── utils.ts      # Utility helpers
│       └── package.json
│
└── server-side/                  # Express + MongoDB Backend
    ├── index.js                  # Express server, MongoDB connection, JWT middleware & REST APIs
    ├── .env                      # Environment variables
    └── package.json