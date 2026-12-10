import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { Permission } from '../permissions/entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignRolePermissionsDto } from './dto/assign-role-permissions.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(Permission) private readonly permissions: Repository<Permission>,
  ) {}

  async create(dto: CreateRoleDto) {
    await this.ensureUniqueName(dto.name);
    return this.roles.save(this.roles.create(dto));
  }

  async findAll() {
    return this.roles.find({ relations: { permissions: true }, order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const role = await this.roles.findOne({ where: { id }, relations: { permissions: true } });
    if (!role) throw new NotFoundException(`Role with id ${id} not found`);
    return role;
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.findOne(id);
    if (dto.name && dto.name !== role.name) await this.ensureUniqueName(dto.name);
    Object.assign(role, dto);
    return this.roles.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    await this.roles.remove(role);
    return { message: `Role with id ${id} deleted successfully` };
  }

  async assignPermissions(id: number, dto: AssignRolePermissionsDto) {
    const role = await this.findOne(id);
    const permissions = await this.permissions.findBy({ id: In(dto.permissionIds) });
    if (permissions.length !== dto.permissionIds.length) {
      throw new NotFoundException('One or more permission ids were not found');
    }
    role.permissions = permissions;
    return this.roles.save(role);
  }

  private async ensureUniqueName(name: string) {
    if (await this.roles.findOne({ where: { name } })) {
      throw new ConflictException('Role name already exists');
    }
  }
}
