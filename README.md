# Fintech Product Page - MERN Stack Assignment

This is a full-stack application for a Fintech Product Page, featuring product browsing, variant selection (Color/Storage), and dynamic EMI calculation backed by secure server-side validation.

## 🛠️ Tech Stack Used

**Frontend:**
*   React.js (Hooks: `useState`, `useEffect`)
*   React Router DOM (Navigation)
*   Axios (API Requests)
*   CSS (Responsive Design)

**Backend:**
*   Node.js
*   Express.js
*   Mongoose (ODM)
*   dotenv (Environment Variables)
*   cors (Cross-Origin Resource Sharing)

**Database:**
*   MongoDB (Atlas or Local)

---

## 🚀 Setup and Run Instructions

### Prerequisites
*   Node.js installed (v16+ recommended).
*   MongoDB installed locally or a MongoDB Atlas URI.

### 1. Clone the Repository
```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Backend Setup
1.  Navigate to the backend folder:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the `backend` root and add your MongoDB URI:
    ```env
    MONGO_URI=mongodb://localhost:27017/fintech_assignment
    PORT=5000
    ```
4.  Seed the database with initial product data:
    ```bash
    node seed.js
    ```
5.  Start the server:
    ```bash
    node server.js
    ```
    *The backend will run on `http://localhost:5000`.*

### 3. Frontend Setup
1.  Open a new terminal and navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the application:
    ```bash
    npm start
    ```
    *The frontend will run on `http://localhost:3000`.*

---

## 📡 API Endpoints

### 1. Get All Products
*   **Endpoint:** `GET /api/products`
*   **Description:** Fetches a list of all available products.
*   **Response:**
    ```json
    [
      {
        "_id": "65f...",
        "name": "Apple iPhone 16 Pro Max",
        "slug": "iphone-16-pro-max",
        "mrp": 159900,
        "basePrice": 144900,
        "variants": [...]
      }
    ]
    ```

### 2. Get Single Product
*   **Endpoint:** `GET /api/products/:slug`
*   **Description:** Fetches details for a specific product by its URL slug.
*   **Response:**
    ```json
    {
      "_id": "65f...",
      "name": "Apple iPhone 16 Pro Max",
      "variants": [
        {
          "color": "Natural Titanium",
          "storage": "256 GB",
          "price": 144900,
          "images": [...]
        }
      ]
    }
    ```

### 3. Create/Verify Order
*   **Endpoint:** `POST /api/orders`
*   **Description:** Validates the selected product variant and tenure, calculates the EMI on the server (to prevent frontend tampering), and processes the order.
*   **Request Body:**
    ```json
    {
      "productId": "65f...",
      "color": "Natural Titanium",
      "storage": "256 GB",
      "tenure": 12
    }
    ```
*   **Response:**
    ```json
    {
      "success": true,
      "data": {
        "productName": "Apple iPhone 16 Pro Max",
        "variant": "Natural Titanium / 256 GB",
        "verifiedEMI": 13353,
        "tenure": 12,
        "message": "Order successfully verified and processed."
      }
    }
    ```

---

## 🗄️ Database Schema

### Product Schema
```javascript
const VariantSchema = new mongoose.Schema({
  color: { type: String, required: true },
  storage: { type: String, required: true },
  price: { type: Number, required: true },
  images: [{ type: String, required: true }]
});

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  mrp: { type: Number, required: true },
  basePrice: { type: Number, required: true },
  variants: [VariantSchema]
});
```
