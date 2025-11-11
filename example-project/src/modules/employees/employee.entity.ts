import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Department } from '../departments/department.entity';
import { Task } from '../tasks/task.entity';
import { User } from '../users/user.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100 })
  firstName!: string;

  @Column({ length: 100 })
  lastName!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ length: 20, nullable: true })
  phoneNumber!: string;

  @Column({ type: 'date' })
  hireDate!: Date;

  @Column({ length: 100 })
  jobTitle!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  salary!: number;

  // Many employees belong to one department
  @ManyToOne(() => Department, (department: Department) => department.employees)
  @JoinColumn({ name: 'departmentId' })
  department!: Department;

  // One employee can have one user account
  @OneToOne(() => User, (user: User) => user.employee)
  user!: User;

  // One employee can have many tasks
  @OneToMany(() => Task, (task: Task) => task.assignedTo)
  tasks!: Task[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
