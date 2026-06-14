import { Router, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { successResponse, errorResponse } from '../utils/response.js';
import { mockUsers } from '../../shared/mockData.js';
import type { LoginRequest, LoginResponse } from '../../shared/types.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'bus-transit-secret-key-2026';

const mockPasswords: Record<string, string> = {
  dispatcher01: bcrypt.hashSync('123456', 10),
  company01: bcrypt.hashSync('123456', 10),
  bureau01: bcrypt.hashSync('123456', 10),
};

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body as LoginRequest;

    if (!username || !password) {
      errorResponse(res, '用户名和密码不能为空');
      return;
    }

    const user = mockUsers.find(u => u.username === username);
    if (!user) {
      errorResponse(res, '用户不存在', 401);
      return;
    }

    const hashedPassword = mockPasswords[username];
    const isValid = await bcrypt.compare(password, hashedPassword);

    if (!isValid) {
      errorResponse(res, '密码错误', 401);
      return;
    }

    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '24h' });

    const response: LoginResponse = {
      token,
      user,
    };

    successResponse(res, response, '登录成功');
  } catch {
    errorResponse(res, '登录失败', 500);
  }
});

router.post('/logout', async (_req: Request, res: Response): Promise<void> => {
  successResponse(res, null, '登出成功');
});

export default router;
