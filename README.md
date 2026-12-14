# 📚 BookNook – Online Book Management Platform

**BookNook** is a modern and user-friendly online book management platform built with Next.js, TypeScript, and MongoDB. It allows users to explore books, manage their personal book collections, and organize their reading activities through a clean and responsive interface.

🔗 **Live Website:** [Add Your Live Website URL Here](https://your-live-site-url.com)

---

## 📸 Screenshots

Here are some screenshots of the BookNook application.

### 1. Homepage
![BookNook Homepage](./screenshots/homepage.png)

### 2. Explore All Books
![Explore All Books](./screenshots/all-books.png)

### 3. My Books
![My Books](./screenshots/my-books.png)

---

## ✨ Key Features

- **Modern Homepage:** An attractive homepage featuring a hero banner slider and an intuitive navigation system.
- **Explore All Books:** Browse and discover all available books with an organized book collection.
- **Add Books:** Users can add new books to the platform.
- **My Books:** Manage and view your personal book collection in one place.
- **Six Book Slots:** Users can borrow or manage up to six books, with a dedicated six-slot layout.
- **User Authentication:** Secure registration, sign-up, and sign-in functionality using Better Auth.
- **Social Authentication:** Supports Google and GitHub sign-in.
- **Dark & Light Mode:** Switch between dark and light themes for a comfortable browsing experience.
- **Responsive Design:** Optimized user interface for desktop, tablet, and mobile devices.
- **Toast Notifications:** Provides instant success and error notifications for user interactions.

---

## 🛠️ Technology Stack

### Frontend
- **Next.js (App Router & Turbopack)** – React-based application framework and routing.
- **React** – Building reusable UI components and interactive interfaces.
- **TypeScript** – Type safety and maintainable code.
- **Tailwind CSS** – Responsive styling and modern layouts.
- **shadcn/ui** – Reusable and accessible UI components.
- **Lucide React** – Clean and modern icons.
- **Swiper.js** – Interactive hero banner slider with autoplay, fade effects, navigation, and pagination.
- **Better Auth** – Authentication and session management.
- **React Hot Toast** – Success and error notifications.

### Backend
- **Node.js** – Server-side JavaScript runtime.
- **Express.js** – REST API development and middleware management.
- **MongoDB** – Database management using the native MongoDB driver.
- **JSON Web Token (JWT)** – Token generation and authentication verification.
- **CORS** – Cross-origin resource sharing.
- **Dotenv** – Environment variable management.

### Tools & Workflow
- **Git** – Version control.
- **GitHub** – Source code hosting and repository management.

---

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Client Directory

```bash
cd client-side
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the client-side root directory and configure the required environment variables.

```env
BETTER_AUTH_SECRET=your_secret
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_MONGO_URI=your_mongodb_connection_string
```

Add any other environment variables required by your project.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to explore BookNook.

---

## 📂 Screenshots Folder Structure

Keep your screenshots inside a folder named `screenshots` in the client-side root directory.

```text
client-side/
│
├── public/
├── src/
├── screenshots/
│   ├── homepage.png
│   ├── all-books.png
│   └── my-books.png
│
├── package.json
├── tsconfig.json
└── README.md
```

**Screenshot Instructions:**
1. Take a screenshot of your homepage and save it as `homepage.png`.
2. Take a screenshot of the Explore All Books page and save it as `all-books.png`.
3. Take a screenshot of the My Books page and save it as `my-books.png`.
4. Put all three images inside the `screenshots` folder.

---

## 🎯 Project Purpose

The main purpose of BookNook is to provide a convenient platform for discovering books and managing personal book collections. This project also demonstrates practical experience with modern full-stack web development technologies, authentication systems, REST APIs, and database integration.

---

## 👨‍💻 Developer

**Developed with ❤️ using Next.js, TypeScript, and MongoDB.**

