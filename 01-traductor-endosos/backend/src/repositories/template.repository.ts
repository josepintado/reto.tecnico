import { Repository } from 'typeorm';
import { EndorseTemplate } from '../models/EndorseTemplate';
import { AppDataSource } from '../config/data-source';

export interface ITemplateRepository {
  findByProductAndType(producto: string, tipoEndoso: string): Promise<EndorseTemplate | null>;
}

export class TemplateRepository implements ITemplateRepository {
  private readonly repo: Repository<EndorseTemplate>;

  constructor() {
    this.repo = AppDataSource.getRepository(EndorseTemplate);
  }

  async findByProductAndType(producto: string, tipoEndoso: string): Promise<EndorseTemplate | null> {
    return this.repo.findOne({
      where: { producto, tipoEndoso, isActive: true },
      relations: ['dynamicFields', 'eventApplied'],
      order: {
        dynamicFields: { fieldOrder: 'ASC' },
        eventApplied: { orderEvent: 'ASC' },
      },
    });
  }
}
