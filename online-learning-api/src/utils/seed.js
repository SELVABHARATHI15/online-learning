/**
 * Seeds the database with a sample instructor, student, and published course.
 * Run with: npm run seed
 */
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const seed = async () => {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([User.deleteMany(), Course.deleteMany(), Enrollment.deleteMany()]);

  console.log('Creating sample instructor and student...');
  const instructor = await User.create({
    name: 'Jane Instructor',
    email: 'instructor@example.com',
    password: 'password123',
    role: 'instructor',
    bio: 'Full-stack developer and educator.',
  });

  const student = await User.create({
    name: 'Sam Student',
    email: 'student@example.com',
    password: 'password123',
    role: 'student',
  });

  console.log('Creating sample course with lessons...');
  const course = await Course.create({
    title: 'Node.js & Express Fundamentals',
    description: 'Learn to build REST APIs with Node.js, Express, and MongoDB from scratch.',
    category: 'web development',
    level: 'beginner',
    price: 49.99,
    isPublished: true,
    instructor: instructor._id,
    lessons: [
      { title: 'Introduction to Node.js', content: 'What is Node.js and why use it.', order: 1, duration: 15 },
      { title: 'Setting up Express', content: 'Building your first Express server.', order: 2, duration: 20 },
      { title: 'Connecting MongoDB with Mongoose', content: 'Schemas, models, and CRUD.', order: 3, duration: 25 },
    ],
  });

  console.log('Seed complete!');
  console.log({
    instructor: { email: instructor.email, password: 'password123' },
    student: { email: student.email, password: 'password123' },
    course: course.title,
  });

  process.exit(0);
};

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
