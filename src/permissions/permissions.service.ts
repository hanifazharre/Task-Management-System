import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(@InjectRepository(Permission) private readonly permissions: Repository<Permission>) {}

  async create(dto: CreatePermissionDto) {
    await this.ensureUniqueName(dto.name);
    return this.permissions.save(this.permissions.create(dto));
  }

  async findAll() {
    return this.permissions.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const permission = await this.permissions.findOne({ where: { id } });
    if (!permission) throw new NotFoundException(`Permission with id ${id} not found`);
    return permission;
  }

  async update(id: number, dto: UpdatePermissionDto) {
    const permission = await this.findOne(id);
    if (dto.name && dto.name !== permission.name) await this.ensureUniqueName(dto.name);
    Object.assign(permission, dto);
    return this.permissions.save(permission);
  }

  async remove(id: number) {
    const permission = await this.findOne(id);
    await this.permissions.remove(permission);
    return { message: `Permission with id ${id} deleted successfully` };
  }

  private async ensureUniqueName(name: string) {
    if (await this.permissions.findOne({ where: { name } })) {
      throw new ConflictException('Permission name already exists');
    }
  }
}
