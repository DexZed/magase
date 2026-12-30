import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './lib/auth.js';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { TransformInterceptor } from './interceptors/transform.interceptor.js';
import { PaymentsModule } from './payments/payments.module.js';
@Module({
  imports: [AuthModule.forRoot({ auth }),

  ConfigModule.forRoot({
    isGlobal: true,
  }),

  PaymentsModule],
  controllers: [AppController],
  providers: [AppService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },

  ],
})
export class AppModule { }
