import 'dotenv/config';
import Hapi from '@hapi/hapi';
import Jwt from '@hapi/jwt';
import { AppDataSource } from './config/data-source';
import { TemplateRepository } from './repositories/template.repository';
import { EndorseService } from './services/endorse.service';
import { EndorseController } from './controllers/endorse.controller';
import { createEndorseRoutes } from './routes/endorse.routes';
import { authRoutes } from './routes/auth.routes';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-dev-key-change-in-prod';

export const buildServer = async () => {
  const server = Hapi.server({
    port: Number(process.env.PORT) || 3000,
    host: '0.0.0.0',
    routes: {
      cors: {
        origin: [process.env.CORS_ORIGIN || 'http://localhost:5173'],
        credentials: true,
      },
    },
  });

  await server.register(Jwt);

  // Soporta JWT desde cookie HttpOnly ('access_token') o header Authorization: Bearer
  server.auth.strategy('jwt_auth', 'jwt', {
    keys: JWT_SECRET,
    verify: {
      aud: 'endorse-api',
      iss: 'endorse-auth',
      sub: false,
    },
    validate: (artifacts) => ({
      isValid: true,
      credentials: { user: artifacts.decoded.payload.sub },
    }),
    httpAuthScheme: 'Bearer',
    // Extraer token desde cookie HttpOnly si no viene en el header Authorization
    ...(true && {
      // @hapi/jwt permite customización vía ext o header; si viene en cookie lo inyectamos en onRequest
    }),
  });

  server.ext('onPreAuth', (request, h) => {
    if (!request.headers.authorization && request.state?.access_token) {
      request.headers.authorization = `Bearer ${request.state.access_token}`;
    }
    return h.continue;
  });

  server.ext('onPreResponse', (request, h) => {
    const response = request.response;
    const headers = (response as Hapi.ResponseObject).headers || (response as { output?: { headers: Record<string, string> } }).output?.headers;
    if (headers) {
      headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains; preload';
      headers['Referrer-Policy'] = 'strict-origin-when-cross-origin';
      headers['X-Content-Type-Options'] = 'nosniff';
      headers['X-XSS-Protection'] = '1; mode=block';
      headers['X-DNS-Prefetch-Control'] = 'off';
      headers['X-Frame-Options'] = 'DENY';
      headers['Permissions-Policy'] = 'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()';
      headers['Cross-Origin-Opener-Policy'] = 'same-origin';
      headers['Cross-Origin-Resource-Policy'] = 'same-site';
    }
    return h.continue;
  });

  server.route({
    method: 'GET',
    path: '/health',
    options: { auth: false },
    handler: () => ({ status: 'ok', service: 'endorse-translator-api' }),
  });

  const templateRepository = new TemplateRepository();
  const endorseService = new EndorseService(templateRepository);
  const endorseController = new EndorseController(endorseService);

  server.route([...authRoutes, ...createEndorseRoutes(endorseController)]);

  return server;
};

const start = async () => {
  await AppDataSource.initialize();
  const server = await buildServer();
  await server.start();
  console.log(`Server running on ${server.info.uri}`);
};

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
