# Mobile Authentication API

A complete Node.js authentication API with JWT tokens and mobile phone CRUD operations.

## Features

- User Authentication (Signup/Signin with JWT)
- Password hashing with bcrypt
- Protected routes with middleware
- Full CRUD operations for mobile data
- MySQL database integration
- Input validation
- Pagination and filtering
- Error handling

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Environment Variables**: dotenv

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Mobile CRUD (All protected)
- `POST /api/mobiles` - Create new mobile
- `GET /api/mobiles` - Get all mobiles (with filters)
- `GET /api/mobiles/:id` - Get single mobile
- `PUT /api/mobiles/:id` - Update mobile
- `DELETE /api/mobiles/:id` - Delete mobile

## Project Structure
mobile-auth-api/
├── src/
│ ├── config/ # Database configuration
│ ├── controllers/ # Business logic
│ ├── middleware/ # Authentication & validation
│ ├── database/ # DB setup scripts
│ ├── routes/ # API routes
│ ├── app.js # Express app setup
│ └── server.js # Server entry point
├── .env.example # Environment variables template
├── .gitignore # Git ignore rules
└── package.json # Dependencies

## Installation

1. Clone the repository:
```bash
git clone https://github.com/furqansautomation/mobile-auth-api.git
cd mobile-auth-api
Install dependencies:
npm install
Setup environment variables:
cp .env.example .env

Setup database:
npm run db:init
Start development server:
npm run dev
Environment Variables
Create .env file:
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=*****
DB_NAME=mobile_auth_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h
NODE_ENV=development
Testing with Postman
Signup
POST http://localhost:3000/api/auth/signup
Content-Type: application/json

{
    "email": "test@example.com",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe"
}
Signin
POST http://localhost:3000/api/auth/signin
Content-Type: application/json

{
    "email": "test@example.com",
    "password": "password123"
}
Create Mobile (Protected)
POST http://localhost:3000/api/mobiles
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
    "name": "iPhone 15",
    "model": "15 Pro",
    "company": "Apple",
    "build_date": "2023-09-22",
    "price": 1299.99
}
Database Schema
Users Table
sql
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    occupation VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
Mobiles Table
sql
CREATE TABLE mobiles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    company VARCHAR(100) NOT NULL,
    build_date DATE NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

Security Features:
    Password hashing with bcrypt
    JWT token authentication
    SQL injection prevention
    Input validation
    CORS enabled
    Environment variable protection