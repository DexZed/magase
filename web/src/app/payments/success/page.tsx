
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SERVER_URL } from '@/lib/constants';



export default function PaymentSuccess() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get('sessionId');

    const [status, setStatus] = useState<
        'loading' | 'success' | 'error'
    >('loading');

    const [message, setMessage] = useState(
        'Verifying your payment...',
    );

    useEffect(() => {
        if (!sessionId) {
            setStatus('error');
            setMessage('Checkout session ID is missing.');
            return;
        }

        async function verifyPayment() {
            try {
                const response = await fetch(
                    `${SERVER_URL}/api/payment/verify`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        credentials: 'include',
                        body: JSON.stringify({ sessionId }),
                    },
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Payment verification failed',
                    );
                }

                setStatus('success');
                setMessage(
                    data.message ||
                    'Payment successful! You are enrolled.',
                );
            } catch (error) {
                setStatus('error');
                setMessage(
                    error instanceof Error
                        ? error.message
                        : 'Unable to verify payment.',
                );
            }
        }

        verifyPayment();
    }, [sessionId]);

    return (
        <main className="flex min-h-screen items-center justify-center p-6">
            <div className="w-full max-w-md rounded-xl border p-8 text-center shadow">
                {status === 'loading' && (
                    <div>
                        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                        <h1 className="text-2xl font-bold">
                            Verifying Payment
                        </h1>
                    </div>
                )}

                {status === 'success' && (
                    <div>
                        <div className="mb-4 text-5xl text-green-600">
                            ✓
                        </div>
                        <h1 className="text-2xl font-bold text-green-600">
                            Payment Successful!
                        </h1>
                    </div>
                )}

                {status === 'error' && (
                    <div>
                        <div className="mb-4 text-5xl text-red-600">
                            ✕
                        </div>
                        <h1 className="text-2xl font-bold text-red-600">
                            Payment Verification Failed
                        </h1>
                    </div>
                )}

                <p className="mt-4 text-gray-600">{message}</p>

                <a
                    href="/catalogue"
                    className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white"
                >
                    Back to Catalogue
                </a>
            </div>
        </main>
    );
}
