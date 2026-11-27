import { EndorseTemplate } from '../models/EndorseTemplate';
import {
  EndorseTranslateRequestDto,
  EndorseTranslateResponseDto,
  DynamicDataItemDto,
  EventAppliedItemDto,
} from '../entities/endorse.dto';

export class EndorseMapper {
  static toCoreJson(
    input: EndorseTranslateRequestDto,
    template: EndorseTemplate
  ): EndorseTranslateResponseDto {
    const sortedFields = [...template.dynamicFields].sort(
      (a, b) => a.fieldOrder - b.fieldOrder
    );

    const dynamicData: DynamicDataItemDto[] = sortedFields.map((field) => {
      const rawValue = field.sourceField ? input[field.sourceField] : undefined;
      const value =
        rawValue !== undefined && rawValue !== null
          ? String(rawValue)
          : (field.defaultValue ?? '');

      return {
        etiqueta: field.etiqueta,
        value,
      };
    });

    const eventAppliedEntities: EventAppliedItemDto[] = [...template.eventApplied]
      .sort((a, b) => a.orderEvent - b.orderEvent)
      .map((evt) => ({
        description: evt.description,
        orderEvent: evt.orderEvent,
      }));

    return {
      policyNumber: input.policyNumber,
      idEnvio: input.idEnvio,
      financialPlansEntity: {
        description: input.frecuencia,
      },
      currency: {
        description: input.moneda,
      },
      productEntity: {
        description: input.producto,
      },
      eventEntity: {
        description: template.eventDescription,
        dynamicData,
      },
      eventAppliedEntities,
      riskUnitEntities: [
        {
          insuranceObjectEntities: [
            {
              insuranceObjectNumber: '1',
              coverageEntities: [],
              participationEntities: [],
            },
          ],
          plansEntity: {
            description: input.plan,
          },
          riskUnitNumber: '1',
        },
      ],
      participationEntities: [],
    };
  }
}
