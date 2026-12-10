import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreatePermissionDto {
  @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(150) name: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
}
