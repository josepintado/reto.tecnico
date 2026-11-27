import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { EndorseTemplate } from './EndorseTemplate';

@Entity('template_dynamic_fields')
export class TemplateDynamicField {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'template_id', type: 'uuid' })
  templateId!: string;

  @Column({ type: 'varchar', length: 100 })
  etiqueta!: string;

  @Column({ name: 'source_field', type: 'varchar', length: 100, nullable: true })
  sourceField!: string | null;

  @Column({ name: 'default_value', type: 'varchar', length: 255, nullable: true })
  defaultValue!: string | null;

  @Column({ name: 'is_required', type: 'boolean', default: false })
  isRequired!: boolean;

  @Column({ name: 'field_order', type: 'int' })
  fieldOrder!: number;

  @ManyToOne(() => EndorseTemplate, (template) => template.dynamicFields, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'template_id' })
  template!: EndorseTemplate;
}
