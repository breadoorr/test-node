# User Management Service

A full-stack user management application built with Express, TypeScript, MongoDB, and vanilla JavaScript frontend.

## Features

- User registration and authentication
- Role-based access control (admin and user roles)
- User status management (active/inactive)
- JWT-based authentication
- Input validation
- Error handling
- Simple frontend interface for testing all functionality

## API Endpoints

- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Authenticate a user
- `GET /api/users/:id` - Get a user by ID (requires authentication as owner or admin)
- `GET /api/users` - Get all users (requires admin authentication)
- `PATCH /api/users/:id/status` - Update a user's status (requires authentication as owner or admin)

## Frontend

The application includes a simple frontend interface to test all the API functionality:

### Features

- User registration form
- Login form with JWT authentication
- User profile view with personal information
- Status toggle for activating/deactivating your account
- Admin dashboard for viewing and managing all users
- Responsive design for desktop and mobile devices

### How to Access

Once the server is running, simply navigate to `http://localhost:3000` in your web browser to access the frontend interface.

### Testing the Frontend

1. **Registration**: Create a new user account with the registration form
2. **Login**: Use your email and password to log in
3. **Profile View**: After logging in, view your profile information
4. **Status Update**: Change your account status between active and inactive
5. **Admin Features**: If you create an admin user, you can access the admin dashboard to view and manage all users

To create an admin user, you can either:
- Modify the registration code to allow role selection
- Directly create an admin user in the database

## Prerequisites

- Node.js (v14 or higher)
- MongoDB

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd user-management-service
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the root directory with the following variables:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/user-management
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRES_IN=1d
   ```

## Running the Application

### Development Mode

```
npm run dev
```

### Production Mode

```
npm run build
npm start
```

## Project Structure

```
├── src/                # Backend source code
│   ├── config/         # Configuration files
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Middleware functions
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── utils/          # Utility functions
│   ├── app.ts          # Express application setup
│   └── index.ts        # Entry point
│
├── public/             # Frontend static files
│   ├── css/            # CSS stylesheets
│   │   └── styles.css  # Main stylesheet
│   ├── js/             # JavaScript files
│   │   └── app.js      # Main frontend application logic
│   └── index.html      # Main HTML page
│
├── dist/               # Compiled TypeScript output
├── node_modules/       # Dependencies
├── .env                # Environment variables
├── package.json        # Project metadata and dependencies
└── tsconfig.json       # TypeScript configuration
```

## User Model

- `fullName`: String (required)
- `dateOfBirth`: Date (required)
- `email`: String (required, unique)
- `password`: String (required, hashed)
- `role`: String (enum: 'admin', 'user', default: 'user')
- `status`: String (enum: 'active', 'inactive', default: 'active')

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. To access protected routes, include the JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## License

This project is licensed under the MIT License.