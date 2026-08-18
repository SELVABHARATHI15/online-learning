const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse, getPagination, buildPaginationMeta } = require('../utils/apiResponse');

// @desc    Create a new course
// @route   POST /api/v1/courses
// @access  Private (instructor)
const createCourse = asyncHandler(async (req, res) => {
  const { title, description, category, level, price, thumbnail } = req.body;

  const course = await Course.create({
    title,
    description,
    category,
    level,
    price,
    thumbnail,
    instructor: req.user._id,
  });

  return sendResponse(res, 201, 'Course created successfully', { course });
});

// @desc    Get all courses with search, filter, and pagination
// @route   GET /api/v1/courses
// @access  Public
// Query params supported:
//   search   -> free text search across title & description
//   category -> exact category match
//   level    -> beginner | intermediate | advanced
//   minPrice, maxPrice -> price range
//   instructor -> filter by instructor id
//   sort     -> e.g. "price", "-price", "createdAt"
//   page, limit -> pagination
const getCourses = asyncHandler(async (req, res) => {
  const { search, category, level, minPrice, maxPrice, instructor, sort } = req.query;

  const filter = {};

  // Students/public should only see published courses by default.
  // Instructors viewing their own catalogue can pass includeUnpublished=true.
  if (req.query.includeUnpublished !== 'true') {
    filter.isPublished = true;
  }

  if (search) {
    filter.$text = { $search: search };
  }
  if (category) {
    filter.category = category.toLowerCase();
  }
  if (level) {
    filter.level = level;
  }
  if (instructor) {
    filter.instructor = instructor;
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const { page, limit, skip } = getPagination(req.query);

  const sortOption = sort ? sort.split(',').join(' ') : '-createdAt';

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('instructor', 'name email bio avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Course.countDocuments(filter),
  ]);

  const meta = buildPaginationMeta({ page, limit, total });

  return sendResponse(res, 200, 'Courses fetched successfully', { courses }, meta);
});

// @desc    Get single course by id
// @route   GET /api/v1/courses/:id
// @access  Public
const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name email bio avatar');
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  return sendResponse(res, 200, 'Course fetched successfully', { course });
});

// @desc    Update a course (owner instructor only)
// @route   PUT /api/v1/courses/:id
// @access  Private (instructor - owner)
const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to modify this course');
  }

  const allowedFields = ['title', 'description', 'category', 'level', 'price', 'thumbnail', 'isPublished'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) course[field] = req.body[field];
  });

  await course.save();

  return sendResponse(res, 200, 'Course updated successfully', { course });
});

// @desc    Delete a course (owner instructor only)
// @route   DELETE /api/v1/courses/:id
// @access  Private (instructor - owner)
const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }

  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to delete this course');
  }

  await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  return sendResponse(res, 200, 'Course deleted successfully');
});

// @desc    Get courses created by the logged-in instructor
// @route   GET /api/v1/courses/mine/list
// @access  Private (instructor)
const getMyCourses = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);

  const filter = { instructor: req.user._id };

  const [courses, total] = await Promise.all([
    Course.find(filter).sort('-createdAt').skip(skip).limit(limit),
    Course.countDocuments(filter),
  ]);

  const meta = buildPaginationMeta({ page, limit, total });

  return sendResponse(res, 200, 'Your courses fetched successfully', { courses }, meta);
});

// @desc    Add a lesson to a course
// @route   POST /api/v1/courses/:id/lessons
// @access  Private (instructor - owner)
const addLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to modify this course');
  }

  const { title, content, htmlContent, duration, order } = req.body;

  course.lessons.push({
    title,
    content,
    htmlContent,
    duration,
    order: order || course.lessons.length + 1,
  });

  await course.save();

  return sendResponse(res, 201, 'Lesson added successfully', { course });
});

// @desc    Update a lesson within a course
// @route   PUT /api/v1/courses/:id/lessons/:lessonId
// @access  Private (instructor - owner)
const updateLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to modify this course');
  }

  const lesson = course.lessons.id(req.params.lessonId);
  if (!lesson) {
    throw ApiError.notFound('Lesson not found');
  }

  const allowedFields = ['title', 'content', 'htmlContent', 'duration', 'order'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) lesson[field] = req.body[field];
  });

  await course.save();

  return sendResponse(res, 200, 'Lesson updated successfully', { course });
});

// @desc    Delete a lesson within a course
// @route   DELETE /api/v1/courses/:id/lessons/:lessonId
// @access  Private (instructor - owner)
const deleteLesson = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to modify this course');
  }

  const lesson = course.lessons.id(req.params.lessonId);
  if (!lesson) {
    throw ApiError.notFound('Lesson not found');
  }

  lesson.deleteOne();
  await course.save();

  return sendResponse(res, 200, 'Lesson deleted successfully', { course });
});

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getMyCourses,
  addLesson,
  updateLesson,
  deleteLesson,
};
