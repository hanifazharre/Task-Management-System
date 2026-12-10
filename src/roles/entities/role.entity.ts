import { Column, CreateDateColumn, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Permission } from '../../permissions/entities/permission.entity';
import { Member } from '../../members/entities/member.entity';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn({ unsigned: true }) id: number;
  @Column({ length: 100, unique: true }) name: string;
  @Column({ type: 'varchar', length: 1000, nullable: true }) description: string | null;

  @ManyToMany(() => Permission, (permission) => permission.roles, { cascade: false })
  @JoinTable({ name: 'role_permissions' })
  permissions: Permission[];

  @ManyToMany(() => Member, (member) => member.roles)
  members: Member[];

  @CreateDateColumn() created_at: Date;
  @UpdateDateColumn() updated_at: Date;
}
