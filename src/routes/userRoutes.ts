import express from 'express';
import {
  registerUser,
  loginUser,
  getUserById,
  getAllUsers,
  updateUserStatus
} from '../controllers/userController';
import {
  registerValidation,
  loginValidation,
  userIdValidation,
  updateStatusValidation
} from '../middleware/validation';
import { authenticate, authorizeAdmin, authorizeOwnerOrAdmin } from '../middleware/auth';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, loginUser);

// Protected routes
router.get('/:id', authenticate, userIdValidation, authorizeOwnerOrAdmin, getUserById);
router.get('/', authenticate, authorizeAdmin, getAllUsers);
router.patch('/:id/status', authenticate, updateStatusValidation, authorizeOwnerOrAdmin, updateUserStatus);

export default router;