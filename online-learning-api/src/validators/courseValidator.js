const { body, param, query } = require('express-validator');

const createCourseValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ min: 3, max: 150 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 3000 }),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('price').notEmpty().withMessage('Price is required').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('thumbnail').optional().custom((value) => {
    if (value && value.trim() !== '') {
      if (!/^(https?:\/\/)/.test(value)) {
        throw new Error('Thumbnail must be a valid URL starting with http:// or https://');
      }
    }
    return true;
  }),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be a boolean'),
];

const updateCourseValidator = [
  param('id').isMongoId().withMessage('Invalid course id'),
  body('title').optional().trim().isLength({ min: 3, max: 150 }),
  body('description').optional().trim().isLength({ max: 3000 }),
  body('category').optional().trim().notEmpty(),
  body('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be a boolean'),
];

const courseIdParamValidator = [param('id').isMongoId().withMessage('Invalid course id')];

const addLessonValidator = [
  param('id').isMongoId().withMessage('Invalid course id'),
  body('title').trim().notEmpty().withMessage('Lesson title is required').isLength({ max: 150 }),
  body('content').optional().trim(),
  body('htmlContent').optional().trim(),
  body('duration').optional().isFloat({ min: 0 }).withMessage('Duration must be a non-negative number'),
  body('order').optional().isInt({ min: 1 }).withMessage('Order must be a positive integer'),
];

const updateLessonValidator = [
  param('id').isMongoId().withMessage('Invalid course id'),
  param('lessonId').isMongoId().withMessage('Invalid lesson id'),
  body('title').optional().trim().isLength({ max: 150 }),
  body('content').optional().trim(),
  body('htmlContent').optional().trim(),
  body('duration').optional().isFloat({ min: 0 }),
  body('order').optional().isInt({ min: 1 }),
];

const listCoursesValidator = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('minPrice must be a non-negative number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('maxPrice must be a non-negative number'),
  query('level').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid level'),
];

module.exports = {
  createCourseValidator,
  updateCourseValidator,
  courseIdParamValidator,
  addLessonValidator,
  updateLessonValidator,
  listCoursesValidator,
};
