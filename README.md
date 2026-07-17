# 🛒 E-Commerce Backend Application

A robust and comprehensive RESTful API built for e-commerce platforms. This backend system provides a secure and scalable infrastructure for managing products, categories, shopping carts, orders, user authentication, and more.

---

## ✨ Key Features

*   **Authentication & Authorization:** Secure user registration, login, and Role-Based Access Control (RBAC) separating customers and admins.
*   **Product & Category Management:** Complete CRUD operations for products and categories, including advanced query filtering and pagination.
*   **Cart & Order Processing:** Seamless handling of shopping carts, checkout processes, and order lifecycle management.
*   **File Uploads:** Secure system for uploading and managing product images and other static assets.
*   **Customer Engagement:** Endpoints for managing Frequently Asked Questions (FAQs) and customer Testimonials.
*   **Admin Reports:** Dedicated features for generating and retrieving store performance reports.
*   **Security & Error Handling:** Centralized error handling, data sanitization to prevent injection attacks, and strict CORS and authentication middlewares.

---

## 📁 Project Structure

The application follows a clean MVC (Model-View-Controller) architecture to ensure maintainability and separation of concerns:

*   **`app.js`**: The main entry point and server configuration file.
*   **`config/`**: Configuration files, including database connection setup (`connectDB.js`).
*   **`routes/`**: API endpoint definitions grouped by feature (Auth, Cart, Products, Orders, Users, etc.).
*   **`controllers/`**: The business logic executing the requests for each corresponding route.
*   **`models/`**: Database schemas defining the structure of the system's entities.
*   **`middlewares/`**: Intervening functions for authentication (`auth-middleware`), role verification (`role-middleware`), file uploads (`upload-middleware`), and request pagination/filtering.
*   **`uploads/`**: The designated directory for safely storing uploaded user and product images.

---

## 🛠️ Tech Stack

*   **Runtime Environment:** Node.js
*   **Framework:** Express.js
*   **Database Integration:** Handled via custom model schemas (ORM/ODM approach)
*   **Authentication:** JSON Web Tokens (JWT)

---

## 🚀 Getting Started

### Prerequisites
Ensure you have **Node.js** and **npm** installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Ecommerce_BackEnd_Application
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and configure the following necessary variables (example):
   ```env
   PORT=3000
   DB_URI=your_database_connection_string
   JWT_SECRET=your_jwt_secret_key
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

---

## 👨‍💻 Author
**Mohamed Hazem**
