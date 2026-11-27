import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { EndorseTemplate } from './EndorseTemplate';

@Entity('template_event_applied')
export class TemplateEventApplied {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'template_id', type: 'uuid' })
  templateId!: string;

  @Column({ type: 'varchar', length: 100 })
  description!: string;

  @Column({ name: 'order_event', type: 'int' })
  orderEvent!: number;

  @ManyToOne(() => EndorseTemplate, (template) => template.eventApplied, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'template_id' })
  template!: EndorseTemplate;
}
