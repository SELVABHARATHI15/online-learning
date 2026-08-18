# Online Learning & Course Management API

RESTful API for an online learning platform with student/instructor roles, course management, and progress tracking. Lessons support HTML content for flexible learning materials.

## Tech Stack
- **Runtime:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Auth:** JWT + bcrypt
- **Validation:** express-validator

## Getting Started

```bash
cd online-learning-api
npm install
cp .env.example .env
# Edit .env with MONGO_URI and JWT_SECRET
npm run dev
```

Server runs at `http://localhost:5000`

## Authentication

Protected routes require: `Authorization: Bearer <JWT_TOKEN>`

## API Endpoints

Base URL: `/api/v1`

### Auth
- `POST /auth/register` - Register user (student/instructor)
- `POST /auth/login` - Login and get token

### Users
- `GET /users/me` - Get own profile
- `PUT /users/me` - Update profile
- `PUT /users/me/password` - Change password

### Courses
- `GET /courses` - List courses (search/filter/paginate)
- `GET /courses/:id` - Get single course
- `POST /courses` - Create course (instructor)
- `PUT /courses/:id` - Update course (owner)
- `DELETE /courses/:id` - Delete course (owner)

### Lessons
- `POST /courses/:id/lessons` - Add lesson (instructor)
- `PUT /courses/:id/lessons/:lessonId` - Update lesson (instructor)
- `DELETE /courses/:id/lessons/:lessonId` - Delete lesson (instructor)

### Enrollments
- `POST /enrollments` - Enroll in course (student)
- `GET /enrollments/mine` - Get my enrollments (student)
- `PATCH /enrollments/:enrollmentId/lessons/:lessonId/complete` - Mark lesson complete (student)

## Request Examples

**Register:**
```json
{ "name": "John Doe", "email": "john@example.com", "password": "password123", "role": "instructor" }
```

**Create Course:**
```json
{ "title": "Course Title", "description": "Description", "category": "web development", "level": "beginner", "price": 49.99, "isPublished": false }
```

**Add Lesson:**
```json
{ "title": "Lesson Title", "content": "Brief description", "htmlContent": "<h1>HTML Content</h1><p>Details...</p>", "duration": 45, "order": 1 }
```

**Enroll:**
```json
{ "courseId": "course_id_here" }
```

## Postman Setup

1. Set environment variable: `baseUrl = http://localhost:5000/api/v1`
2. Register instructor → save token as `{{instructorToken}}`
3. Register student → save token as `{{studentToken}}`
4. Use `Authorization: Bearer {{instructorToken}}` for course/lesson operations
5. Use `Authorization: Bearer {{studentToken}}` for enrollment operations

## Response Format

Success: `{"success": true, "message": "...", "data": {...}}`
Error: `{"success": false, "message": "...", "errors": [...]}`
