const express = require('express');
const { getMe, updateMe, changePassword, getUserById, deleteMe } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const {
  updateProfileValidator,
  changePasswordValidator,
} = require('../validators/authValidator');

const router = express.Router();

router.get('/me', protect, getMe);
router.put('/me', protect, updateProfileValidator, validateRequest, updateMe);
router.put('/me/password', protect, changePasswordValidator, validateRequest, changePassword);
router.delete('/me', protect, deleteMe);
router.get('/:id', getUserById);

module.exports = router;
