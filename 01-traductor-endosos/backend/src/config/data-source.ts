import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { EndorseTemplate } from '../models/EndorseTemplate';
import { TemplateDynamicField } from '../models/TemplateDynamicField';
import { TemplateEventApplied } from '../models/TemplateEventApplied';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'endorse_db',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  synchronize: process.env.NODE_ENV !== 'production',
  logging: false,
  entities: [EndorseTemplate, TemplateDynamicField, TemplateEventApplied],
});
