import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PaymentsService } from './payments.service.js';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@AllowAnonymous()
@Controller('payment')

export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) { }

  @Post('checkout')
  async createCheckout(@Req() req: any, @Body() body: { classId: number }) {
    // Get the ID from the authenticated user, not the request body.
    return this.paymentsService.createCheckoutSession(
      req.user.id,
      body.classId,
    );
  }

  @Post('verify')
  async verifyPayment(
    @Req() req: any,
    @Body() body: { sessionId: string },
  ) {
    return this.paymentsService.verifyAndFulfillSession(
      req.user.id,
      body.sessionId,
    );
  }

  @Get('history')
  async getPaymentHistory(@Req() req: any) {
    return this.paymentsService.getPaymentHistory(req.user.id);
  }
}