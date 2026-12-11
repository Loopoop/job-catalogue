# Job Cataloger - MongoDB Backend REST API

This is the Node.js / Express backend server connected to a **MongoDB** database for the **Job Cataloger Android App**.

## 🚀 Quick Start

### Option 1: Direct Node.js Run (Requires local MongoDB installed or MongoDB Atlas URL)

1. Navigate to backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your MongoDB connection string in `.env` (Optional):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/jobcataloger
   ```
4. Start the server:
   ```bash
   npm start
   ```

---

### Option 2: Docker Compose (Runs MongoDB + Backend Server in 1 command)

```bash
docker compose up -d --build
```

---

## 📡 API Endpoints Summary

- `GET /api/health` - Server healthcheck
- `POST /api/login` - Authenticate user credentials against MongoDB
- `GET /api/users` - Get all registered staff/users
- `POST /api/users` - Create user profile
- `DELETE /api/users/:id` - Remove user profile
- `GET /api/categories` - Get all product categories
- `POST /api/categories` - Create new category
- `GET /api/products` - Get product inventory
- `POST /api/products` - Add new product
- `PUT /api/products/:id` - Edit product details
- `PATCH /api/products/:id/stock` - Update stock quantity
- `DELETE /api/products/:id` - Delete product
- `GET /api/sales` - Get sales transaction audit log
- `POST /api/sales` - Record a new sale & update stock level in MongoDB
