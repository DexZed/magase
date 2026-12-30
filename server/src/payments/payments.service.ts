import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { APP_URL } from '../lib/constants.js';
// import { prisma } from '../lib/prisma.js';
// import { PaymentStatus } from '../generated/prisma/enums.js';

// --- Mock DB Types & Seed Data ---
const MockPaymentStatus = {
    pending: 'pending',
    succeeded: 'succeeded',
    failed: 'failed',
} as const;

interface MockUser {
    id: string;
    email?: string;
}

interface MockClass {
    id: number;
    name: string;
    description?: string | null;
    price: number;
    currency: string;
    status?: string;
}

interface MockPayment {
    id: number;
    userId: string;
    classId: number;
    amount: number;
    currency: string;
    status: string;
    stripeCheckoutSessionId?: string | null;
    stripePaymentIntentId?: string | null;
    createdAt: Date;
}

interface MockEnrollment {
    id: number;
    studentId: string;
    classId: number;
    paymentId: number;
    createdAt: Date;
}

const mockDb = {
    nextPaymentId: 1,
    nextEnrollmentId: 1,
    users: [
        { id: 'user-1', email: 'student@example.com' },
        { id: '1', email: 'student1@example.com' },
    ] as MockUser[],
    classes: [
        {
            id: 1,
            name: 'Intro to TypeScript',
            description: 'Hands-on TypeScript fundamentals',
            price: 49.99,
            currency: 'usd',
            status: 'active',
        },
        {
            id: 2,
            name: 'NestJS APIs',
            description: 'Build scalable backends with NestJS',
            price: 79.0,
            currency: 'usd',
            status: 'active',
        },
    ] as MockClass[],
    payments: [] as MockPayment[],
    enrollments: [] as MockEnrollment[],
};

@Injectable()
export class PaymentsService {
    private stripe: Stripe;

    constructor(private configService: ConfigService) {
        this.stripe = new Stripe(
            this.configService.get<string>('STRIPE_API_SECRET')!,
        );
    }

    // 1. Create Checkout Session
    async createCheckoutSession(userId: any, classId: any) {
        const normalizedUserId = String(userId ?? 'user-1');
        const normalizedClassId = Number(classId);

        // --- PRISMA (COMMENTED OUT) ---
        // const existingEnrollment = await prisma.enrollment.findUnique({
        //   where: {
        //     studentId_classId: {
        //       studentId: userId,
        //       classId: classId,
        //     },
        //   },
        // });

        // --- MOCK DB ---
        const existingEnrollment = mockDb.enrollments.find(
            (e) =>
                e.studentId === normalizedUserId && e.classId === normalizedClassId,
        );

        if (existingEnrollment) {
            throw new ConflictException('You are already enrolled in this class');
        }

        // --- PRISMA (COMMENTED OUT) ---
        // const classItem = await prisma.class.findUnique({
        //   where: { id: classId },
        // });

        // --- MOCK DB ---
        const classItem = mockDb.classes.find((c) => c.id === normalizedClassId);

        if (!classItem) {
            throw new NotFoundException('Class not found');
        }

        const unitAmount = Math.round(Number(classItem.price) * 100);

        // Create a pending payment record
        // --- PRISMA (COMMENTED OUT) ---
        // const payment = await prisma.payment.create({
        //   data: {
        //     userId,
        //     classId,
        //     amount: classItem.price,
        //     currency: classItem.currency,
        //     status: PaymentStatus.pending,
        //   },
        // });

        // --- MOCK DB ---
        const payment: MockPayment = {
            id: mockDb.nextPaymentId++,
            userId: normalizedUserId,
            classId: normalizedClassId,
            amount: Number(classItem.price),
            currency: classItem.currency || 'usd',
            status: MockPaymentStatus.pending,
            stripeCheckoutSessionId: null,
            stripePaymentIntentId: null,
            createdAt: new Date(),
        };
        mockDb.payments.push(payment);

        const session = await this.stripe.checkout.sessions.create({

            line_items: [
                {
                    price_data: {
                        currency: classItem.currency,
                        product_data: {
                            name: classItem.name,
                            description: classItem.description || undefined,
                        },
                        unit_amount: unitAmount,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url:
                `${APP_URL}/payments/success?sessionId={CHECKOUT_SESSION_ID}`,
            cancel_url:
                `${APP_URL}/payments/failed?sessionId={CHECKOUT_SESSION_ID}`,
            metadata: {
                userId: normalizedUserId,
                classId: String(normalizedClassId),
                paymentId: String(payment.id),
            },
        });

        // Save Stripe session ID
        // --- PRISMA (COMMENTED OUT) ---
        // await prisma.payment.update({
        //   where: { id: payment.id },
        //   data: { stripeCheckoutSessionId: session.id },
        // });

        // --- MOCK DB ---
        payment.stripeCheckoutSessionId = session.id;

        return {
            url: session.url,
            stripeId: session.id,
        };
    }

    async verifyAndFulfillSession(userId: any, sessionId: any) {
        const normalizedUserId = String(userId ?? '');
        const normalizedSessionId = String(sessionId ?? '');

        const session =
            await this.stripe.checkout.sessions.retrieve(normalizedSessionId);

        if (!session) {
            throw new NotFoundException('Stripe checkout session not found');
        }

        if (session.payment_status !== 'paid') {
            throw new BadRequestException(
                'Payment has not been completed successfully',
            );
        }

        const paymentId = Number(session.metadata?.paymentId);
        const classId = Number(session.metadata?.classId);
        const resolvedUserId = normalizedUserId || String(session.metadata?.userId ?? '');
        const paymentIntentId = session.payment_intent as string;

        // --- PRISMA (COMMENTED OUT) ---
        // const payment = await prisma.payment.findUnique({
        //   where: { id: paymentId },
        // });

        // --- MOCK DB ---
        const payment = mockDb.payments.find((p) => p.id === paymentId);

        if (!payment) {
            throw new NotFoundException('Payment record not found');
        }

        // If already succeeded, just return success
        // --- PRISMA (COMMENTED OUT) ---
        // if (payment.status === PaymentStatus.succeeded) {
        if (payment.status === MockPaymentStatus.succeeded) {
            return { success: true, message: 'Already verified and enrolled' };
        }

        // Update payment status and create enrollment atomically
        // --- PRISMA (COMMENTED OUT) ---
        // await prisma.$transaction(async (tx) => {
        //   const updatedPayment = await tx.payment.update({
        //     where: { id: paymentId },
        //     data: {
        //       status: PaymentStatus.succeeded,
        //       stripePaymentIntentId: paymentIntentId,
        //     },
        //   });
        //
        //   // Safely create enrollment
        //   await tx.enrollment.create({
        //     data: {
        //       studentId: userId,
        //       classId: classId,
        //       paymentId: updatedPayment.id,
        //     },
        //   });
        // });

        // --- MOCK DB ---
        payment.status = MockPaymentStatus.succeeded;
        payment.stripePaymentIntentId = paymentIntentId;

        mockDb.enrollments.push({
            id: mockDb.nextEnrollmentId++,
            studentId: resolvedUserId || payment.userId,
            classId: classId || payment.classId,
            paymentId: payment.id,
            createdAt: new Date(),
        });

        return {
            success: true,
            message: 'Payment verified and enrollment successful',
        };
    }

    async getPaymentHistory(studentId: any) {
        const normalizedStudentId = String(studentId ?? '');

        // --- PRISMA (COMMENTED OUT) ---
        // const user = await prisma.user.findUnique({
        //   where: { id: studentId },
        // });

        // --- MOCK DB ---
        const user = mockDb.users.find((u) => u.id === normalizedStudentId);
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // --- PRISMA (COMMENTED OUT) ---
        // const paymnets = await prisma.payment.findMany({
        //   where: { userId: studentId },
        //   include: {
        //     class: {
        //       select: {
        //         id: true,
        //         name: true,
        //         description: true,
        //         price: true,
        //         status: true,
        //       },
        //     },
        //   },
        //   orderBy: { createdAt: 'desc' },
        // });

        // --- MOCK DB ---
        const payments = mockDb.payments
            .filter((p) => p.userId === normalizedStudentId)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            .map((p) => {
                const cls = mockDb.classes.find((c) => c.id === p.classId);
                return {
                    ...p,
                    class: cls
                        ? {
                            id: cls.id,
                            name: cls.name,
                            description: cls.description,
                            price: cls.price,
                            status: cls.status,
                        }
                        : null,
                };
            });

        if (payments.length === 0) {
            throw new NotFoundException('No payments found');
        }

        return { success: true, data: payments };
    }
}