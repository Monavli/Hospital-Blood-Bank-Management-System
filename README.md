# Hospital Blood Bank Management System (BBMS)

A complete full-stack solution for hospital staff and administrators to manage blood inventory, donor registration, and emergency requests.

## 🚀 Getting Started

### 1. Database Setup
1. Open **MySQL Workbench** or any MySQL client.
2. Execute the script located at `database/schema.sql`.
3. This will create the `bbms_db` database and populate it with sample data.

### 2. Backend Setup
1. Open a terminal in the `backend/` folder.
2. Create/Update the `.env` file with your MySQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=bbms_db
   JWT_SECRET=super_secret_key_123
   ```
3. Run: `npm install`
4. Run: `npm run dev`

### 3. Frontend Setup
1. Open a terminal in the `frontend/` folder.
2. Run: `npm install`
3. Run: `npm run dev`
4. Access the app at `http://localhost:5173`

## 🔐 Credentials
Use the following credentials to log in:
- **Admin**: `admin@bbms.com` / `admin123`
- **Staff**: `staff@bbms.com` / `admin123`

## ✨ Features
- **Modern Dashboard**: Real-time analytics, total units summaries, and low-stock alerts.
- **Inventory Management**: Track collection, expiry dates, and unit availability.
- **Donor Registry**: Age validation (18+) and donation history tracking.
- **Priority Request Queue**: Manage patient requests with Critical/Urgent/Normal priority levels.
- **Distribution Matching**: Transactional logic to issue compatible blood units to patients.
- **High-Premium UI**: Glassmorphism cards, Framer Motion animations, and a cohesive Red-accented design system.

## 🛠️ Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React.
- **Backend**: Node.js, Express, MySQL2, JWT, BcryptJS.
- **Database**: MySQL.
