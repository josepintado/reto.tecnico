import { Request, ResponseToolkit } from '@hapi/hapi';
import Jwt from '@hapi/jwt';
import Boom from '@hapi/boom';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-key-change-in-prod';

export class AuthController {
  static login = async (request: Request, h: ResponseToolkit) => {
    const { username, password } = request.payload as { username: string; password: string };

    // Validación simple de demo; en producción validar contra IdP / BD
    const validUser = process.env.DEMO_USER || 'admin';
    const validPass = process.env.DEMO_PASSWORD || 'interseguro2026';

    if (username !== validUser || password !== validPass) {
      throw Boom.unauthorized('Credenciales inválidas');
    }

    const token = Jwt.token.generate(
      {
        aud: 'endorse-api',
        iss: 'endorse-auth',
        sub: username,
      },
      {
        key: JWT_SECRET,
        algorithm: 'HS256',
      },
      {
        ttlSec: 3600,
      }
    );

    const isProd = process.env.NODE_ENV === 'production';

    return h
      .response({ message: 'Autenticación exitosa', user: username })
      .state('access_token', token, {
        isHttpOnly: true,
        isSecure: isProd,
        isSameSite: isProd ? 'None' : 'Lax',
        path: '/',
        ttl: 3600 * 1000,
      })
      .code(200);
  };

  static logout = async (_request: Request, h: ResponseToolkit) => {
    return h
      .response({ message: 'Sesión cerrada' })
      .unstate('access_token', { path: '/' })
      .code(200);
  };
}
