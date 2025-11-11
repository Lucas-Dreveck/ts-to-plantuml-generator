import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, ManyToMany, JoinTable, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Task } from '../tasks/task.entity';
import { Employee } from '../employees/employee.entity';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 200 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string;

  @Column({ type: 'date' })
  startDate!: Date;

  @Column({ type: 'date', nullable: true })
  endDate!: Date;

  @Column({
    type: 'enum',
    enum: ['planning', 'in-progress', 'on-hold', 'completed', 'cancelled'],
    default: 'planning',
  })
  status!: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  budget!: number;

  // Project manager (one project has one manager)
  @ManyToOne(() => Employee)
  @JoinColumn({ name: 'managerId' })
  manager!: Employee;

  // Many projects can have many team members
  @ManyToMany(() => Employee)
  @JoinTable({
    name: 'project_team_members',
    joinColumn: { name: 'projectId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'employeeId', referencedColumnName: 'id' },
  })
  teamMembers!: Employee[];

  // One project has many tasks
  @OneToMany(() => Task, (task: Task) => task.project)
  tasks!: Task[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
