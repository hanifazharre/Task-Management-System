import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Book } from '../books/entities/book.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Payment } from './entities/payment.entity';

@Injectable()
export class OrdersService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async create(dto: CreateOrderDto) {
    if (!dto.items?.length) throw new BadRequestException('Order must contain at least one book');

    const quantities = new Map<number, number>();
    for (const item of dto.items) {
      quantities.set(item.book_id, (quantities.get(item.book_id) ?? 0) + item.quantity);
    }

    return this.dataSource.transaction(async (manager) => {
      const bookRepo = manager.getRepository(Book);
      const orderRepo = manager.getRepository(Order);
      const itemRepo = manager.getRepository(OrderItem);
      const paymentRepo = manager.getRepository(Payment);

      let totalCents = 0;
      const preparedItems: Array<{ book: Book; quantity: number; unitCents: number }> = [];

      for (const [bookId, quantity] of quantities) {
        const book = await bookRepo.findOne({ where: { id: bookId }, lock: { mode: 'pessimistic_write' } });
        if (!book) throw new NotFoundException(`Book with id ${bookId} not found`);
        if (book.stock < quantity) {
          throw new BadRequestException(`Insufficient stock for book "${book.title}". Available: ${book.stock}`);
        }
        const unitCents = Math.round(Number(book.price) * 100);
        totalCents += unitCents * quantity;
        preparedItems.push({ book, quantity, unitCents });
        book.stock -= quantity;
        await bookRepo.save(book);
      }

      const amountPaidCents = Math.round(dto.payment.amount_paid * 100);
      if (amountPaidCents < totalCents) {
        throw new BadRequestException('Amount paid is less than the order total');
      }

      const order = await orderRepo.save(orderRepo.create({
        customer_name: dto.customer_name,
        customer_phone: dto.customer_phone ?? null,
        total: (totalCents / 100).toFixed(2),
        status: OrderStatus.PAID,
      }));

      for (const prepared of preparedItems) {
        await itemRepo.save(itemRepo.create({
          order_id: order.id,
          book_id: prepared.book.id,
          quantity: prepared.quantity,
          unit_price: (prepared.unitCents / 100).toFixed(2),
          subtotal: ((prepared.unitCents * prepared.quantity) / 100).toFixed(2),
        }));
      }

      await paymentRepo.save(paymentRepo.create({
        order_id: order.id,
        method: dto.payment.method,
        amount_paid: (amountPaidCents / 100).toFixed(2),
        change_amount: ((amountPaidCents - totalCents) / 100).toFixed(2),
      }));

      return orderRepo.findOne({
        where: { id: order.id },
        relations: { items: { book: true }, payment: true },
      });
    });
  }

  async findAll() {
    return this.dataSource.getRepository(Order).find({
      relations: { items: { book: true }, payment: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const order = await this.dataSource.getRepository(Order).findOne({
      where: { id },
      relations: { items: { book: true }, payment: true },
    });
    if (!order) throw new NotFoundException(`Order with id ${id} not found`);
    return order;
  }
}
