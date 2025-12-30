import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { User, UserRole } from '../models/User';

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

/**
 * Authentication middleware to protect routes
 */
export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    // Extract token
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      res.status(401).json({ message: 'Invalid or expired token' });
      return;
    }

    // Find user by ID
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    // Check if user is active
    if (user.status !== 'active') {
      res.status(403).json({ message: 'User account is inactive' });
      return;
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * Admin role authorization middleware
 */
export const authorizeAdmin = (req: Request, res: Response, next: NextFunction): void => {
  if (req.user && req.user.role === UserRole.ADMIN) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin role required' });
  }
};

/**
 * Check if user is accessing their own resource or is an admin
 */
export const authorizeOwnerOrAdmin = (req: Request, res: Response, next: NextFunction): void => {
  const userId = req.params.id;
  
  if (
    req.user && 
    (req.user._id.toString() === userId || req.user.role === UserRole.ADMIN)
  ) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Not authorized to access this resource' });
  }
};