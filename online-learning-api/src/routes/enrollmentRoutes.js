const express = require('express');
const {
  enrollInCourse,
  getMyEnrollments,
  getEnrollmentById,
  completeLesson,
  getCourseEnrollments,
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const {
  enrollValidator,
  completeLessonValidator,
  enrollmentIdParamValidator,
} = require('../validators/enrollmentValidator');

const router = express.Router();

// Student enrolls in a course
router.post('/', protect, authorize('student'), enrollValidator, validateRequest, enrollInCourse);

// Student views their own enrollments
router.get('/mine', protect, authorize('student'), getMyEnrollments);

// Instructor views students enrolled in one of their courses
router.get('/course/:courseId', protect, authorize('instructor', 'admin'), getCourseEnrollments);

// Single enrollment detail (owning student or course instructor)
router.get('/:enrollmentId', protect, enrollmentIdParamValidator, validateRequest, getEnrollmentById);

// Mark a lesson complete -> triggers progress recalculation
router.patch(
  '/:enrollmentId/lessons/:lessonId/complete',
  protect,
  authorize('student'),
  completeLessonValidator,
  validateRequest,
  completeLesson
);

module.exports = router;
