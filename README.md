# Online Learning Platform

A comprehensive online learning management system built with the MERN stack (MongoDB, Express.js, React, Node.js). The platform supports student and instructor roles, course creation with HTML-based lessons, enrollment management, and progress tracking.

## 🚀 Features

### For Students
- Browse and search courses by category, level, and price
- Enroll in published courses
- View lessons with rich HTML content
- Track learning progress with automatic completion tracking
- Manage personal profile and settings

### For Instructors
- Create and manage courses
- Add lessons with HTML content (supports headings, code blocks, images, tables, etc.)
- Publish/unpublish courses
- Track student enrollments and progress
- Manage instructor profile

### For Admins
- Full system access and management
- User and course administration

## 🛠 Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **Context API** - State management (Auth, Theme)
- **CSS3** - Styling with custom CSS variables

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

## 📁 Project Structure

```
online-learning/
├── online-learning-api/          # Backend API
│   ├── src/
│   │   ├── controllers/          # Route handlers
│   │   ├── models/               # Database models
│   │   ├── routes/               # API routes
│   │   ├── middleware/           # Auth, validation, error handling
│   │   ├── validators/           # Request validation rules
│   │   └── utils/                # Helper functions
│   ├── server.js                 # API entry point
│   └── package.json
├── online-learning-frontend/      # Frontend React App
│   ├── src/
│   │   ├── components/           # Reusable components
│   │   ├── context/              # Context providers
│   │   ├── pages/                # Page components
│   │   ├── services/             # API service
│   │   ├── App.jsx               # Main app component
│   │   └── App.css               # Global styles
│   └── package.json
└── README.md                     # This file
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to API directory**
```bash
cd online-learning-api
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_learning_db
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
DEFAULT_PAGE_LIMIT=10
```

4. **Start the API server**
```bash
npm run dev
```

The API will run at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd online-learning-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create `.env` file in the frontend root:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

4. **Start the development server**
```bash
npm run dev
```

The frontend will run at `http://localhost:5173`

## 👥 User Roles

### Student
- Browse and enroll in courses
- View lessons and track progress
- Manage personal profile

### Instructor
- Create and manage courses
- Add lessons with HTML content
- Publish courses for students
- View student enrollments

### Admin
- Full system access
- Manage users and courses

## 📚 API Documentation

For detailed API documentation, see [online-learning-api/README.md](./online-learning-api/README.md)

### Key Endpoints

**Authentication**
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

**Courses**
- `GET /api/v1/courses` - List all courses
- `POST /api/v1/courses` - Create course (instructor)
- `GET /api/v1/courses/:id` - Get course details

**Lessons**
- `POST /api/v1/courses/:id/lessons` - Add lesson (instructor)
- `PUT /api/v1/courses/:id/lessons/:lessonId` - Update lesson (instructor)

**Enrollments**
- `POST /api/v1/enrollments` - Enroll in course (student)
- `PATCH /api/v1/enrollments/:enrollmentId/lessons/:lessonId/complete` - Mark lesson complete

## 🎨 Frontend Pages

- **Home** - Course listing with search and filters
- **Login/Register** - User authentication
- **Dashboard** - User dashboard (role-based)
- **Course Detail** - Course information and lesson viewer
- **Create Course** - Course creation form (instructor)
- **Lesson Management** - Add/edit lessons (instructor)
- **Profile** - User profile management

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:
- Tokens are generated upon registration/login
- Tokens are stored in localStorage
- Protected routes require valid JWT in Authorization header
- Tokens expire after 7 days (configurable)

## 📝 Lesson Content

Lessons support rich HTML content including:
- Headings (h1-h6)
- Paragraphs and text formatting
- Code blocks with syntax highlighting
- Images and media
- Tables
- Lists (ordered/unordered)
- Links and anchors

HTML content is safely rendered using React's `dangerouslySetInnerHTML` with proper sanitization.

## 🧪 Testing

### Manual Testing
1. Register as instructor
2. Create a course with lessons
3. Publish the course
4. Register as student
5. Enroll in the course
6. View lessons and track progress

### API Testing
Use Postman or similar tool with the API documentation provided in the backend README.

## 🐛 Troubleshooting

**Common Issues:**

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check MONGO_URI in .env file
   - Verify MongoDB credentials

2. **CORS Errors**
   - Ensure backend CORS is configured for frontend URL
   - Check API_URL in frontend .env

3. **Authentication Issues**
   - Clear browser localStorage
   - Verify JWT_SECRET in backend .env
   - Check token expiration

## 📄 License

This project is for educational purposes.

## 👨‍💻 Development

### Adding New Features
1. Backend: Add controller, route, and validation rules
2. Frontend: Create page component and add routing
3. Update API documentation

### Code Style
- Use meaningful variable names
- Follow existing code patterns
- Add comments for complex logic
- Maintain consistent formatting

## 🤝 Contributing

This is a learning project. Feel free to fork and modify for your own use.

## 📞 Support

For issues or questions, refer to the API documentation or check the code comments for implementation details.
# online-learning
# online-learning
