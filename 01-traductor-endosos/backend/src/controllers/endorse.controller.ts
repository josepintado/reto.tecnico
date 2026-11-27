import { Request, ResponseToolkit } from '@hapi/hapi';
import { EndorseService } from '../services/endorse.service';
import { EndorseTranslateRequestDto } from '../entities/endorse.dto';

export class EndorseController {
  constructor(private readonly endorseService: EndorseService) {}

  translate = async (request: Request, h: ResponseToolkit) => {
    const payload = request.payload as EndorseTranslateRequestDto;
    const result = await this.endorseService.translate(payload);
    return h.response(result).code(200);
  };
}
