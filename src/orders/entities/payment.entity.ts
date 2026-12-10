import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Order } from './order.entity';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn({ unsigned: true })
  id: number;

  @Column({ unsigned: true, unique: true })
  order_id: number;

  @OneToOne(() => Order, (order) => order.payment, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ length: 50 })
  method: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount_paid: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  change_amount: string;

  @CreateDateColumn()
  paid_at: Date;
}
