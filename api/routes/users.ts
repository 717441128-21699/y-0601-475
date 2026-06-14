import { Router, type Response } from 'express';
import { successResponse, errorResponse } from '../utils/response.js';
import { authMiddleware, roleMiddleware, type AuthRequest } from '../middleware/auth.js';
import { mockUsers } from '../../shared/mockData.js';
import type { User } from '../../shared/types.js';

const router = Router();

const users: User[] = [...mockUsers];

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['bureau_admin']),
  async (_req: AuthRequest, res: Response): Promise<void> => {
    try {
      successResponse(res, users);
    } catch {
      errorResponse(res, '获取用户列表失败', 500);
    }
  }
);

router.get(
  '/:id',
  authMiddleware,
  roleMiddleware(['bureau_admin']),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const user = users.find((u) => u.id === req.params.id);
      if (!user) {
        errorResponse(res, '用户不存在', 404);
        return;
      }
      successResponse(res, user);
    } catch {
      errorResponse(res, '获取用户信息失败', 500);
    }
  }
);

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['bureau_admin']),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { username, name, role, city, district, permissions } = req.body;

      if (!username || !name || !role) {
        errorResponse(res, '用户名、姓名和角色不能为空', 400);
        return;
      }

      const existingUser = users.find((u) => u.username === username);
      if (existingUser) {
        errorResponse(res, '用户名已存在', 400);
        return;
      }

      const newUser: User = {
        id: `user-${String(users.length + 1).padStart(3, '0')}`,
        username,
        name,
        role,
        city: city || '北京市',
        district: district || '',
        permissions: permissions || [],
      };

      users.push(newUser);
      successResponse(res, newUser, '用户创建成功');
    } catch {
      errorResponse(res, '创建用户失败', 500);
    }
  }
);

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['bureau_admin']),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userIndex = users.findIndex((u) => u.id === req.params.id);
      if (userIndex === -1) {
        errorResponse(res, '用户不存在', 404);
        return;
      }

      const { username, name, role, city, district, permissions } = req.body;

      if (username) {
        const existingUser = users.find(
          (u) => u.username === username && u.id !== req.params.id
        );
        if (existingUser) {
          errorResponse(res, '用户名已存在', 400);
          return;
        }
      }

      const updatedUser: User = {
        ...users[userIndex],
        username: username || users[userIndex].username,
        name: name || users[userIndex].name,
        role: role || users[userIndex].role,
        city: city !== undefined ? city : users[userIndex].city,
        district: district !== undefined ? district : users[userIndex].district,
        permissions: permissions || users[userIndex].permissions,
      };

      users[userIndex] = updatedUser;
      successResponse(res, updatedUser, '用户更新成功');
    } catch {
      errorResponse(res, '更新用户失败', 500);
    }
  }
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['bureau_admin']),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userIndex = users.findIndex((u) => u.id === req.params.id);
      if (userIndex === -1) {
        errorResponse(res, '用户不存在', 404);
        return;
      }

      users.splice(userIndex, 1);
      successResponse(res, null, '用户删除成功');
    } catch {
      errorResponse(res, '删除用户失败', 500);
    }
  }
);

export default router;
