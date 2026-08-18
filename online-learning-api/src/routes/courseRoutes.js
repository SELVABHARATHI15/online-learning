const express = require('express');
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getMyCourses,
  addLesson,
  updateLesson,
  deleteLesson,
} = require('../controllers/courseController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const {
  createCourseValidator,
  updateCourseValidator,
  courseIdParamValidator,
  addLessonValidator,
  updateLessonValidator,
  listCoursesValidator,
} = require('../validators/courseValidator');

const router = express.Router();

// Public: browse / search / filter courses
router.get('/', listCoursesValidator, validateRequest, getCourses);

// Instructor: list own courses (must be defined before "/:id" to avoid route collision)
router.get('/mine/list', protect, authorize('instructor', 'admin'), getMyCourses);

router.get('/:id', courseIdParamValidator, validateRequest, getCourseById);

router.post('/', protect, authorize('instructor', 'admin'), createCourseValidator, validateRequest, createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), updateCourseValidator, validateRequest, updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), courseIdParamValidator, validateRequest, deleteCourse);

// Lesson management (nested under course)
router.post(
  '/:id/lessons',
  protect,
  authorize('instructor', 'admin'),
  addLessonValidator,
  validateRequest,
  addLesson
);
router.put(
  '/:id/lessons/:lessonId',
  protect,
  authorize('instructor', 'admin'),
  updateLessonValidator,
  validateRequest,
  updateLesson
);
router.delete(
  '/:id/lessons/:lessonId',
  protect,
  authorize('instructor', 'admin'),
  updateLessonValidator,
  validateRequest,
  deleteLesson
);

module.exports = router;
