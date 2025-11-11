import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Project } from '../projects/project.entity';
import { Employee } from '../employees/employee.entity';

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({
    type: 'enum',
    enum: ['todo', 'in-progress', 'in-review', 'done'],
    default: 'todo',
  })
  status!: string;

  @Column({
    type: 'enum',
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  })
  priority!: string;

  @Column({ type: 'date', nullable: true })
  dueDate!: Date;

  @Column({ type: 'int', default: 0 })
  estimatedHours!: number;

  @Column({ type: 'int', default: 0 })
  actualHours!: number;

  // Many tasks belong to one project
  @ManyToOne(() => Project, (project: Project) => project.tasks)
  @JoinColumn({ name: 'projectId' })
  project!: Project;

  // Many tasks can be assigned to one employee
  @ManyToOne(() => Employee, (employee: Employee) => employee.tasks)
  @JoinColumn({ name: 'assignedToId' })
  assignedTo!: Employee;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
