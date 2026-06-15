import { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import type { User } from '../../shared/types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'bus-transit-secret-key-2026';

export interface AuthRequest extends Request {
  user?: User;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    res.status(401).json({
      code: 401,
      message: '未提供认证令牌',
      data: null,
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as User;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({
      code: 401,
      message: '认证令牌无效或已过期',
      data: null,
    });
  }
};

export const roleMiddleware = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        code: 401,
        message: '用户未认证',
        data: null,
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        code: 403,
        message: '权限不足',
        data: null,
      });
      return;
    }

    next();
  };
};

export interface Scope {
  city?: string;
  district?: string;
}

export const getEffectiveScope = (req: AuthRequest): Scope => {
  const user = req.user;

  if (!user) {
    return {};
  }

  const queryCity = req.query.city as string;
  const queryDistrict = req.query.district as string;

  switch (user.role) {
    case 'bureau_admin':
      return {
        city: queryCity || undefined,
        district: queryDistrict || undefined,
      };

    case 'company_admin':
      return {
        city: user.city || undefined,
        district: queryDistrict || undefined,
      };

    case 'dispatcher':
      return {
        city: user.city || undefined,
        district: user.district || undefined,
      };

    default:
      return {
        city: user.city || undefined,
        district: user.district || undefined,
      };
  }
};
