const mongoose = require('mongoose');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse, getPagination, buildPaginationMeta } = require('../utils/apiResponse');

// @desc    Enroll the logged-in student in a course
// @route   POST /api/v1/enrollments
// @access  Private (student)
const enrollInCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.body;

  const course = await Course.findById(courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  if (!course.isPublished) {
    throw ApiError.badRequest('This course is not currently available for enrollment');
  }

  // Explicit pre-check gives a friendly error message; the unique compound
  // index on (student, course) is the authoritative guard against race conditions.
  const alreadyEnrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
  if (alreadyEnrolled) {
    throw ApiError.conflict('You are already enrolled in this course');
  }

  let enrollment;
  try {
    enrollment = await Enrollment.create({ student: req.user._id, course: courseId });
  } catch (err) {
    if (err.code === 11000) {
      throw ApiError.conflict('You are already enrolled in this course');
    }
    throw err;
  }

  course.enrollmentCount += 1;
  await course.save();

  return sendResponse(res, 201, 'Enrolled in course successfully', { enrollment });
});

// @desc    Get all enrollments for the logged-in student
// @route   GET /api/v1/enrollments/mine
// @access  Private (student)
const getMyEnrollments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { student: req.user._id };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('course', 'title description category level price thumbnail lessons instructor')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Enrollment.countDocuments(filter),
  ]);

  const meta = buildPaginationMeta({ page, limit, total });

  return sendResponse(res, 200, 'Enrollments fetched successfully', { enrollments }, meta);
});

// @desc    Get a single enrollment with detailed progress
// @route   GET /api/v1/enrollments/:enrollmentId
// @access  Private (owning student, or course instructor)
const getEnrollmentById = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.enrollmentId).populate('course');
  if (!enrollment) {
    throw ApiError.notFound('Enrollment not found');
  }

  const isOwner = enrollment.student.toString() === req.user._id.toString();
  const isCourseInstructor = enrollment.course.instructor.toString() === req.user._id.toString();

  if (!isOwner && !isCourseInstructor && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to view this enrollment');
  }

  return sendResponse(res, 200, 'Enrollment fetched successfully', { enrollment });
});

// @desc    Mark a lesson as completed for an enrollment and recalculate progress
// @route   PATCH /api/v1/enrollments/:enrollmentId/lessons/:lessonId/complete
// @access  Private (owning student)
const completeLesson = asyncHandler(async (req, res) => {
  const { enrollmentId, lessonId } = req.params;

  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) {
    throw ApiError.notFound('Enrollment not found');
  }
  if (enrollment.student.toString() !== req.user._id.toString()) {
    throw ApiError.forbidden('You are not allowed to update this enrollment');
  }

  const course = await Course.findById(enrollment.course);
  if (!course) {
    throw ApiError.notFound('Associated course no longer exists');
  }

  const lessonExists = course.lessons.id(lessonId);
  if (!lessonExists) {
    throw ApiError.notFound('Lesson not found in this course');
  }

  const alreadyCompleted = enrollment.completedLessons.some(
    (id) => id.toString() === lessonId.toString()
  );

  if (!alreadyCompleted) {
    enrollment.completedLessons.push(lessonId);
  }

  // Recalculate progress percentage based on total lessons in the course
  const totalLessons = course.lessons.length;
  const completedCount = enrollment.completedLessons.length;
  enrollment.progressPercent = totalLessons > 0
    ? Math.round((completedCount / totalLessons) * 100)
    : 0;

  if (enrollment.progressPercent >= 100) {
    enrollment.status = 'completed';
    enrollment.completedAt = enrollment.completedAt || new Date();
  } else {
    enrollment.status = 'in-progress';
    enrollment.completedAt = null;
  }

  await enrollment.save();

  return sendResponse(res, 200, 'Lesson marked as completed', { enrollment });
});

// @desc    Get list of students enrolled in a course (for the course's instructor)
// @route   GET /api/v1/enrollments/course/:courseId
// @access  Private (course instructor)
const getCourseEnrollments = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  const course = await Course.findById(courseId);
  if (!course) {
    throw ApiError.notFound('Course not found');
  }
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw ApiError.forbidden('You are not allowed to view enrollments for this course');
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { course: courseId };

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('student', 'name email avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Enrollment.countDocuments(filter),
  ]);

  const meta = buildPaginationMeta({ page, limit, total });

  return sendResponse(res, 200, 'Course enrollments fetched successfully', { enrollments }, meta);
});

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentById,
  completeLesson,
  getCourseEnrollments,
};
