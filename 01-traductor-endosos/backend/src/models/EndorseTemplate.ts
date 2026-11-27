import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Unique,
} from 'typeorm';
import { TemplateDynamicField } from './TemplateDynamicField';
import { TemplateEventApplied } from './TemplateEventApplied';

@Entity('endorse_templates')
@Unique('uq_producto_tipo_endoso', ['producto', 'tipoEndoso'])
export class EndorseTemplate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100 })
  producto!: string;

  @Column({ name: 'tipo_endoso', type: 'varchar', length: 100 })
  tipoEndoso!: string;

  @Column({ name: 'event_description', type: 'varchar', length: 100, default: 'SolicitarEndoso' })
  eventDescription!: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => TemplateDynamicField, (field) => field.template, { cascade: true })
  dynamicFields!: TemplateDynamicField[];

  @OneToMany(() => TemplateEventApplied, (evt) => evt.template, { cascade: true })
  eventApplied!: TemplateEventApplied[];
}
