import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { OrdersService } from './orders.service';
import {
  CreateOrderDto,
  UpdateOrderStatusDto,
  OrderFilterDto,
} from './dto/order.dto';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Request() req: any, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(req.user.id, createOrderDto);
  }

  @Get()
  findUserOrders(@Request() req: any) {
    return this.ordersService.findUserOrders(req.user.id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAll(@Query() filters: OrderFilterDto) {
    return this.ordersService.findAll(filters);
  }

  @Get('admin/dashboard/stats')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  getDashboardStats() {
    return this.ordersService.getDashboardStats();
  }

  @Get('admin/dashboard/recent')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  getRecentOrders() {
    return this.ordersService.getRecentOrders();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, updateStatusDto);
  }

  @Post(':id/invoice')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  generateInvoice(@Param('id') id: string) {
    return this.ordersService.generateInvoice(id);
  }
}
