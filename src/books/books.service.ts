import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book) private readonly repo: Repository<Book>) {}

  create(dto: CreateBookDto) {
    const book = this.repo.create({
      title: dto.title,
      author: dto.author ?? null,
      price: dto.price.toFixed(2),
      stock: dto.stock,
    });
    return this.repo.save(book);
  }

  findAll() {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const book = await this.repo.findOne({ where: { id }, relations: { order_items: true } });
    if (!book) throw new NotFoundException(`Book with id ${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.repo.findOne({ where: { id } });
    if (!book) throw new NotFoundException(`Book with id ${id} not found`);
    if (dto.price !== undefined) dto.price = Number(dto.price);
    if (dto.stock !== undefined && dto.stock < 0) throw new BadRequestException('Stock cannot be negative');
    Object.assign(book, dto, dto.price !== undefined ? { price: dto.price.toFixed(2) } : {});
    return this.repo.save(book);
  }

  async remove(id: number) {
    const book = await this.repo.findOne({ where: { id } });
    if (!book) throw new NotFoundException(`Book with id ${id} not found`);
    await this.repo.remove(book);
    return { message: `Book with id ${id} deleted successfully` };
  }
}
