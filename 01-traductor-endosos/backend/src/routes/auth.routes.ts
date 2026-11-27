import { ServerRoute } from '@hapi/hapi';
import Joi from 'joi';
import { AuthController } from '../controllers/auth.controller';

export const authRoutes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/api/v1/auth/login',
    options: {
      auth: false,
      validate: {
        payload: Joi.object({
          username: Joi.string().required(),
          password: Joi.string().required(),
        }),
      },
    },
    handler: AuthController.login,
  },
  {
    method: 'POST',
    path: '/api/v1/auth/logout',
    options: {
      auth: false,
    },
    handler: AuthController.logout,
  },
];
