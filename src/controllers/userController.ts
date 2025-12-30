import { Request, Response } from 'express';
import { User, UserStatus } from '../models/User';
import { generateToken } from '../utils/jwt';

/**
 * Register a new user
 * POST /api/users/register
 */
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, dateOfBirth, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'User with this email already exists' });
      return;
    }

    // Create new user
    const user = await User.create({
      fullName,
      dateOfBirth,
      email,
      password,
      role,
      status: UserStatus.ACTIVE
    });

    // Generate JWT token
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message || 'Unknown error occurred'
    });
  }
};

/**
 * Authenticate user & get token
 * POST /api/users/login
 */
export const loginUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Check if user is active
    if (user.status !== UserStatus.ACTIVE) {
      res.status(401).json({ message: 'Your account is inactive' });
      return;
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    // Generate JWT token
    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message || 'Unknown error occurred'
    });
  }
};

/**
 * Get user by ID
 * GET /api/users/:id
 * Requires authentication: Owner or Admin
 */
export const getUserById = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error: any) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message || 'Unknown error occurred'
    });
  }
};

/**
 * Get all users
 * GET /api/users
 * Requires authentication: Admin only
 */
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error: any) {
    console.error('Get all users error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message || 'Unknown error occurred'
    });
  }
};

/**
 * Update user status (block/unblock)
 * PATCH /api/users/:id/status
 * Requires authentication: Owner or Admin
 */
export const updateUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    
    const user = await User.findById(req.params.id);
    
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    user.status = status;
    await user.save();

    res.json({
      message: `User ${status === UserStatus.ACTIVE ? 'activated' : 'deactivated'} successfully`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (error: any) {
    console.error('Update user status error:', error);
    res.status(500).json({ 
      message: 'Server error', 
      error: error.message || 'Unknown error occurred'
    });
  }
};