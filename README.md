CHECKOUT MY WEBSITE: https://vehicle-rental-system-rouge-theta.vercel.app/
# DriveEase: Beginner-Friendly Vehicle Rental Service Application

DriveEase is a full-stack Vehicle Rental Service Application designed for college-level mini/major academic projects. It features role-based access for Customers and Vehicle Owners, an integrated Python AI price prediction module, and real-time Leaflet maps GPS tracking.

---

## 🚀 Key Features

### 👤 User/Customer Module
* **Registration & Login:** Authenticated with JSON Web Tokens (JWT).
* **Browse Vehicles:** Search and filter listings by type and location.
* **AI Dynamic Calculator:** Run live AI estimations directly on vehicle listings.
* **Booking Panel:** Select reservation dates and calculate costs in real-time.
* **Booking Logs:** View booking statuses (Pending, Confirmed, Completed, Cancelled).
* **GPS Live Tracking:** View an active animated vehicle route on a Leaflet Map for confirmed rentals.

### 🛡️ Owner Module
* **Manage Listings:** Add new vehicles, specify details, or delete listings.
* **AI Pricing Engine:** Form-embedded price suggestions that automatically calculate the optimal rental price based on type, location, and demand levels.
* **Manage Reservations:** Accept booking requests, mark trips as finished, or reject bookings.
* **GPS tracking:** Track active vehicle runs directly from the bookings dashboard.

### 🧠 AI Price Prediction
* **Python Scikit-Learn Model:** Trains a Linear Regression model on a synthetic dataset (1,000 samples) capturing seasonal demand variations, location weights, and vehicle categories.
* **Self-Healing Flask API:** Exposes a prediction endpoint on port 5000. If the trained model file (`model.pkl`) is missing, the API automatically triggers the training script.
* **Seamless Fallback:** If the Python service is offline, the Node.js backend seamlessly runs a fallback pricing algorithm to guarantee execution during presentations.

---

## 🛠️ Technology Stack
* **Frontend:** React.js, Tailwind CSS, Lucide Icons
* **Backend:** Node.js, Express.js, JWT, Axios
* **Database:** MongoDB, Mongoose ODM
* **AI Service:** Python 3, Flask, Scikit-learn, Pandas, Joblib
* **Maps API:** Leaflet (OpenStreetMap tiles - 100% Free, no API keys required!)

---

## 📁 Project Directory Structures

```
vehicle-rental-system/
├── backend/                  # Node.js + Express API Backend
│   ├── config/               # Database connection
│   ├── controllers/          # Business logic (auth, vehicles, bookings)
│   ├── middleware/           # Route guards (protect, authorize)
│   ├── models/               # Mongoose schemas (User, Vehicle, Booking)
│   └── routes/               # Express endpoints router
├── frontend/                 # React.js + Vite + Tailwind Client
│   ├── src/
│   │   ├── components/       # Common components (Navbar, etc.)
│   │   ├── context/          # State managers (Auth, Theme)
│   │   └── pages/            # View pages (Dashboard, Listing, tracking)
│   └── index.html            # Main HTML, links Leaflet styles & Google Fonts
└── ai/                       # Python Flask AI Microservice
    ├── app.py                # Flask Server
    ├── train_model.py        # Model Trainer Script
    └── requirements.txt      # Python dependencies
```

---

## 💾 Database Collections Schema

### `users`
* `name`: String (User's full name)
* `email`: String (Unique index, login credential)
* `password`: Hashed String (Encrypted via bcrypt)
* `role`: String (`'customer'`, `'owner'`, or `'admin'`)
* `createdAt`: Date

### `vehicles`
* `name`: String (e.g. Tesla Model 3)
* `type`: String (`'Car'`, `'Bike'`, `'SUV'`, `'Scooter'`)
* `vehicleNumber`: String (Unique registration)
* `location`: String (Downtown, Airport, Suburbs, Beachfront)
* `lat` / `lng`: Numbers (GPS coordinates for Leaflet)
* `availabilityStatus`: String (`'Available'`, `'Rented'`, `'Maintenance'`)
* `pricePerDay`: Number
* `image`: String (Image URL)
* `owner`: Ref -> `User`

### `bookings`
* `vehicle`: Ref -> `Vehicle`
* `customer`: Ref -> `User`
* `owner`: Ref -> `User`
* `startDate`: Date
* `endDate`: Date
* `totalAmount`: Number
* `status`: String (`'Pending'`, `'Confirmed'`, `'Completed'`, `'Cancelled'`)

---

## 🔌 API Endpoints Map

### Auth Route (`/api/auth`)
* `POST /register` - Register new account.
* `POST /login` - Sign in and receive JWT token.
* `GET /profile` - Retrieve current profile info (JWT Required).

### Vehicles Route (`/api/vehicles`)
* `GET /` - Browse vehicles (Supports query params `?type=...&location=...`).
* `GET /owner` - Get listings created by current owner (Owner only).
* `GET /:id` - Get specific vehicle specs.
* `POST /` - Add a vehicle (Owner only).
* `PUT /:id` - Update vehicle specs (Owner only).
* `DELETE /:id` - Delete vehicle from fleet (Owner only).
* `POST /predict-price` - Fetches recommended rental pricing.

### Bookings Route (`/api/bookings`)
* `POST /` - Reserve a vehicle (Customer only).
* `GET /customer` - List current customer's bookings.
* `GET /owner` - List bookings on current owner's fleet.
* `PUT /:id/status` - Update reservation status (Confirm / Cancel / Complete).

---

## ⚙️ Step-by-Step Setup & Development Guide

### Prerequisites
Make sure you have [Node.js (v18+)](https://nodejs.org) and [Python (v3.8+)](https://python.org) installed on your system.

---

### Step 1: Clone and Extract
Extract this project directory to your desired workspace path.

---

### Step 2: Database Setup
Ensure you have MongoDB running locally on port `27017` (default). 
If you use MongoDB Atlas (Cloud Database), open `backend/.env` and modify:
```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/vehicle-rental
```

---

### Step 3: Install & Start backend API Server
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the API server:
   ```bash
   npm run dev
   ```
   *The server runs on **port 5001**.*

---

### Step 4: Install & Start Python AI Service
1. Navigate to the AI directory:
   ```bash
   cd ai
   ```
2. (Recommended) Create a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the Flask microservice:
   ```bash
   python app.py
   ```
   *The AI service will automatically train the model and start listening on **port 5000**.*

---

### Step 5: Install & Start React Client
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React client:
   ```bash
   npm run dev
   ```
   *The React client will launch on **port 3000**.*

---

## 🎓 Academic Presentation Demo Walkthrough

### Default Accounts seeded out-of-the-box:
To make demonstration seamless, the backend automatically seeds the database with the following demo credentials if empty:

* **Customer Credentials:**
  * **Email:** `customer@example.com`
  * **Password:** `password123`
* **Owner Credentials:**
  * **Email:** `owner@example.com`
  * **Password:** `password123`
* **Admin Credentials:**
  * **Email:** `admin@example.com`
  * **Password:** `password123`

### Demo Steps:
1. **Login as Customer:**
   * Login with `customer@example.com`.
   * Go to **Browse Vehicles**. Try the search bar or select filters (e.g. Airport, Suburbs).
   * Click **AI Predict** on any vehicle card, select 'High Demand', and notice how the price adjusts using the ML model.
   * Click **View Details** on a vehicle (e.g., Tesla Model 3), pick a date range, see the total cost calculate, and click **Confirm Rental Booking**.
   * Go to **My Bookings**. The reservation is currently `Pending` owner approval.

2. **Login as Owner:**
   * Open a different browser or logout, then login with `owner@example.com`.
   * On the **Owner Cockpit**, see the incoming pending reservation request. Click the green **Approve (Check)** button.
   * Go to **Manage Vehicles** and click **Add New Vehicle**. 
   * Enter a name, type (e.g., SUV), location (e.g., Airport), select "High Demand", and click **Calculate Recommended Price**. Note that it auto-fills the price input using the AI service. Click **Add Listing**.

3. **Verify GPS Live Tracking:**
   * Go back to the customer view or owner bookings log.
   * Since the booking is now `Confirmed`, a blue **GPS Track** or **Track Vehicle GPS** button will be available.
   * Click it to open the Leaflet Map. Watch the car icon actively travel along the route in real-time with live updates for speed, ETA, and distance remaining!
