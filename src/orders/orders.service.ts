import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateOrderDto,
  UpdateOrderStatusDto,
  OrderFilterDto,
} from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    // Get user's cart
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Calculate total
    const totalAmount = cart.items.reduce((sum, item) => {
      const price = Number(item.product.price);
      const discount = Number(item.product.discount);
      const finalPrice = price - (price * discount) / 100;
      return sum + finalPrice * item.quantity;
    }, 0);

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create order
    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        userId,
        totalAmount,
        deliveryType: createOrderDto.deliveryType as any,
        paymentMethod: createOrderDto.paymentMethod,
        customerName: createOrderDto.customerName,
        customerPhone: createOrderDto.customerPhone,
        customerAddress: createOrderDto.customerAddress,
        notes: createOrderDto.notes,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
            discount: item.product.discount,
          })),
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Clear cart
    await this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return order;
  }

  async findAll(filters: OrderFilterDto) {
    const { status, page = 1, limit = 20 } = filters;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          items: {
            include: {
              product: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findUserOrders(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        invoice: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
          },
        },
        items: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
        invoice: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateStatus(id: string, updateStatusDto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: { status: updateStatusDto.status as any },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Generate invoice if order is confirmed and doesn't have one
    if (updateStatusDto.status === 'CONFIRMED') {
      const existingInvoice = await this.prisma.invoice.findUnique({
        where: { orderId: id },
      });

      if (!existingInvoice) {
        await this.generateInvoice(id);
      }
    }

    return updatedOrder;
  }

  async generateInvoice(orderId: string) {
    const order = await this.findOne(orderId);

    // Check if invoice already exists
    const existingInvoice = await this.prisma.invoice.findUnique({
      where: { orderId },
    });

    if (existingInvoice) {
      return existingInvoice;
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const invoice = await this.prisma.invoice.create({
      data: {
        orderId,
        invoiceNumber,
      },
      include: {
        order: {
          include: {
            user: true,
            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });

    return invoice;
  }

  async getDashboardStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [todayOrders, monthlyRevenue, totalCustomers, totalProducts] =
      await Promise.all([
        this.prisma.order.findMany({
          where: {
            createdAt: { gte: today },
          },
        }),
        this.prisma.order.aggregate({
          where: {
            createdAt: { gte: startOfMonth },
            status: { not: 'CANCELLED' },
          },
          _sum: {
            totalAmount: true,
          },
        }),
        this.prisma.user.count({
          where: { role: 'CUSTOMER' },
        }),
        this.prisma.product.count(),
      ]);

    const todayRevenue = todayOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, order) => sum + Number(order.totalAmount), 0);

    return {
      todayOrders: {
        count: todayOrders.length,
        revenue: todayRevenue,
      },
      monthlyRevenue: Number(monthlyRevenue._sum.totalAmount || 0),
      totalCustomers,
      totalProducts,
    };
  }

  async getRecentOrders(limit = 10) {
    return this.prisma.order.findMany({
      take: limit,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            product: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
