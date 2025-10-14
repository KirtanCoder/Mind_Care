# 🚀 Installation and Setup Instructions

## Backend Setup

### 1. Install Dependencies
```bash
cd mind_care_backend
npm install
```

### 2. Environment Setup
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env file with your actual values:
# - MongoDB connection string
# - JWT secret key
# - Google OAuth credentials (if using Google login)
```

### 3. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# Using MongoDB Community Edition
mongod

# Or using MongoDB Compass/Atlas cloud connection
```

### 4. Start the Backend Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The backend will start on `http://localhost:5000`

## Frontend Setup

### 1. Install Dependencies
```bash
cd mind_care_frontend
npm install
# or
bun install
```

### 2. Start the Frontend Development Server
```bash
npm run dev
# or
bun dev
```

The frontend will start on `http://localhost:8081`

## 🧪 Testing the Login

### Demo Credentials
The system automatically creates demo users:

**Student Account:**
- Email: `student@mindbuddy.com`
- Password: `student123`
- Role: Student

**Counselor Account:**
- Email: `counselor@mindbuddy.com`
- Password: `counselor123`
- Role: Counselor

**Admin Account:**
- Email: `admin@mindbuddy.com`
- Password: `admin123`
- Role: Admin

### Testing Steps
1. Navigate to `http://localhost:8081/login`
2. Select a role tab (Student/Counselor/Admin)
3. The form will auto-fill with demo credentials
4. Click "Sign In" or use Google OAuth
5. You should be redirected to the dashboard

## 🔧 Troubleshooting

### Common Issues:

1. **CORS Error**: Make sure backend is running on port 5000 and frontend on 8081
2. **MongoDB Connection**: Ensure MongoDB is running and connection string is correct
3. **Dependencies**: Run `npm install` in both frontend and backend directories
4. **Environment Variables**: Make sure `.env` file exists with correct values

### Debug Steps:
1. Check browser console for errors
2. Check backend console for error messages
3. Verify MongoDB connection
4. Test API endpoints directly using Postman/Thunder Client