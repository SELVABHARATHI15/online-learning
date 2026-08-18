const { body, param } = require('express-validator');

const enrollValidator = [body('courseId').isMongoId().withMessage('A valid courseId is required')];

const completeLessonValidator = [
  param('enrollmentId').isMongoId().withMessage('Invalid enrollment id'),
  param('lessonId').isMongoId().withMessage('Invalid lesson id'),
];

const enrollmentIdParamValidator = [param('enrollmentId').isMongoId().withMessage('Invalid enrollment id')];

module.exports = { enrollValidator, completeLessonValidator, enrollmentIdParamValidator };
