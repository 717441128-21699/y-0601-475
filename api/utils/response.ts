import type { Response } from 'express';
import type { ApiResponse } from '../../shared/types.js';

export const successResponse = <T>(res: Response, data: T, message = 'success'): void => {
  const response: ApiResponse<T> = {
    code: 200,
    message,
    data,
  };
  res.status(200).json(response);
};

export const errorResponse = (res: Response, message: string, code = 400): void => {
  const response: ApiResponse<null> = {
    code,
    message,
    data: null,
  };
  res.status(code).json(response);
};
