import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Book } from '../../books/entities/book.entity';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ unsigned: true })
  order_id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ unsigned: true })
  book_id: number;

  @ManyToOne(() => Book, (book) => book.order_items, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @Column({ unsigned: true })
  quantity: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  unit_price: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  subtotal: string;
}
