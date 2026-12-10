import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Member } from './entities/member.entity';
import { Team } from '../teams/entities/team.entity';
import { MembersController } from './members.controller';
import { MembersService } from './members.service';
import { Role } from '../roles/entities/role.entity';
@Module({
  imports: [TypeOrmModule.forFeature([Member, Team, Role])],
  controllers: [MembersController],
  providers: [MembersService],
  exports: [MembersService],
})
export class MembersModule {}
