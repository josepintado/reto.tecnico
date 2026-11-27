import { EndorseService } from '../src/services/endorse.service';
import { ITemplateRepository } from '../src/repositories/template.repository';
import { EndorseTemplate } from '../src/models/EndorseTemplate';
import { EndorseTranslateRequestDto } from '../src/entities/endorse.dto';

const mockTemplate: EndorseTemplate = {
  id: 'tpl-1',
  producto: 'Rumbo',
  tipoEndoso: 'CambioFrecuencia',
  eventDescription: 'SolicitarEndoso',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  dynamicFields: [
    { id: '1', templateId: 'tpl-1', etiqueta: 'ProductosVida', sourceField: 'producto', defaultValue: null, isRequired: true, fieldOrder: 1, template: {} as EndorseTemplate },
    { id: '2', templateId: 'tpl-1', etiqueta: 'NombreUsuario', sourceField: 'usuario', defaultValue: null, isRequired: true, fieldOrder: 2, template: {} as EndorseTemplate },
    { id: '3', templateId: 'tpl-1', etiqueta: 'NumeroPolizaEndoso', sourceField: 'policyNumber', defaultValue: null, isRequired: true, fieldOrder: 3, template: {} as EndorseTemplate },
    { id: '4', templateId: 'tpl-1', etiqueta: 'TipoEndosoPol', sourceField: null, defaultValue: 'Endoso Simple', isRequired: false, fieldOrder: 4, template: {} as EndorseTemplate },
    { id: '5', templateId: 'tpl-1', etiqueta: 'TipoVigenciaEndoso', sourceField: null, defaultValue: '', isRequired: false, fieldOrder: 5, template: {} as EndorseTemplate },
  ],
  eventApplied: [
    { id: 'e2', templateId: 'tpl-1', description: 'AprobarEndoso', orderEvent: 2, template: {} as EndorseTemplate },
    { id: 'e1', templateId: 'tpl-1', description: 'SolicitarEndoso', orderEvent: 1, template: {} as EndorseTemplate },
  ],
};

describe('EndorseService', () => {
  const validInput: EndorseTranslateRequestDto = {
    policyNumber: '08200000049',
    idEnvio: 5984,
    frecuencia: 'Semestral',
    tipoEndoso: 'CambioFrecuencia',
    producto: 'Rumbo',
    plan: 'PlanRumbo',
    moneda: 'Nuevo Sol',
    usuario: 'interface.servicios',
  };

  it('debe traducir el JSON plano al formato del core respetando orden y valores por defecto', async () => {
    const mockRepo: ITemplateRepository = {
      findByProductAndType: jest.fn().mockResolvedValue(mockTemplate),
    };
    const service = new EndorseService(mockRepo);

    const result = await service.translate(validInput);

    expect(result.policyNumber).toBe('08200000049');
    expect(result.financialPlansEntity.description).toBe('Semestral');
    expect(result.currency.description).toBe('Nuevo Sol');
    expect(result.productEntity.description).toBe('Rumbo');
    expect(result.eventEntity.description).toBe('SolicitarEndoso');
    expect(result.eventEntity.dynamicData).toEqual([
      { etiqueta: 'ProductosVida', value: 'Rumbo' },
      { etiqueta: 'NombreUsuario', value: 'interface.servicios' },
      { etiqueta: 'NumeroPolizaEndoso', value: '08200000049' },
      { etiqueta: 'TipoEndosoPol', value: 'Endoso Simple' },
      { etiqueta: 'TipoVigenciaEndoso', value: '' },
    ]);
    expect(result.eventAppliedEntities).toEqual([
      { description: 'SolicitarEndoso', orderEvent: 1 },
      { description: 'AprobarEndoso', orderEvent: 2 },
    ]);
    expect(result.riskUnitEntities[0].plansEntity.description).toBe('PlanRumbo');
  });

  it('debe lanzar error 404 si no existe plantilla para producto y tipoEndoso', async () => {
    const mockRepo: ITemplateRepository = {
      findByProductAndType: jest.fn().mockResolvedValue(null),
    };
    const service = new EndorseService(mockRepo);

    await expect(service.translate(validInput)).rejects.toThrow(/No existe una plantilla activa/);
  });

  it('debe lanzar error 400 si falta un campo obligatorio definido en la plantilla', async () => {
    const mockRepo: ITemplateRepository = {
      findByProductAndType: jest.fn().mockResolvedValue(mockTemplate),
    };
    const service = new EndorseService(mockRepo);

    const incompleteInput = { ...validInput, usuario: undefined };
    await expect(service.translate(incompleteInput)).rejects.toThrow(/Faltan campos obligatorios.*usuario/);
  });
});
