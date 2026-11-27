import Boom from '@hapi/boom';
import { ITemplateRepository } from '../repositories/template.repository';
import { EndorseTranslateRequestDto, EndorseTranslateResponseDto } from '../entities/endorse.dto';
import { EndorseMapper } from '../mappers/endorse.mapper';

export class EndorseService {
  constructor(private readonly templateRepository: ITemplateRepository) {}

  async translate(input: EndorseTranslateRequestDto): Promise<EndorseTranslateResponseDto> {
    const template = await this.templateRepository.findByProductAndType(
      input.producto,
      input.tipoEndoso
    );

    if (!template) {
      throw Boom.notFound(
        `No existe una plantilla activa para producto='${input.producto}' y tipoEndoso='${input.tipoEndoso}'`
      );
    }

    const missingFields: string[] = [];
    for (const field of template.dynamicFields) {
      if (field.isRequired && field.sourceField) {
        const val = input[field.sourceField];
        if (val === undefined || val === null || val === '') {
          missingFields.push(field.sourceField);
        }
      }
    }

    if (missingFields.length > 0) {
      throw Boom.badRequest(
        `Faltan campos obligatorios requeridos por la plantilla: ${missingFields.join(', ')}`
      );
    }

    return EndorseMapper.toCoreJson(input, template);
  }
}
