import { ServerRoute } from '@hapi/hapi';
import Joi from 'joi';
import { EndorseController } from '../controllers/endorse.controller';

export const createEndorseRoutes = (controller: EndorseController): ServerRoute[] => [
  {
    method: 'POST',
    path: '/api/v1/endorse/translate',
    options: {
      auth: 'jwt_auth',
      validate: {
        payload: Joi.object({
          policyNumber: Joi.string().required(),
          idEnvio: Joi.number().integer().required(),
          frecuencia: Joi.string().required(),
          tipoEndoso: Joi.string().required(),
          producto: Joi.string().required(),
          plan: Joi.string().required(),
          moneda: Joi.string().required(),
        }).unknown(true),
        failAction: (_request, _h, err) => {
          throw err;
        },
      },
    },
    handler: controller.translate,
  },
];
