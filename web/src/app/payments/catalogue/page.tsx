import { SERVER_URL } from "@/lib/constants";
import { useState } from "react";

const classes = [
    {
        id: 1,
        name: 'Intro to TypeScript',
        description: 'Hands-on TypeScript fundamentals',
        price: 49.99,
        currency: 'USD',
    },
    {
        id: 2,
        name: 'NestJS APIs',
        description: 'Build scalable backends with NestJS',
        price: 79.0,
        currency: 'USD',
    },
];


export default function CataloguePage() {
    const [loadingId, setLoadingId] = useState<number | null>(null);
    const [error, setError] = useState('');

    async function handleCheckout(classId: number) {
        try {
            setLoadingId(classId);
            setError('');

            const response = await fetch(`${SERVER_URL}/api/payments/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Add your real authentication token here.
                    // Authorization: `Bearer ${token}`,
                },
                credentials: 'include',
                body: JSON.stringify({ classId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to start checkout');
            }

            if (!data.url) {
                throw new Error('Stripe checkout URL was not returned');
            }

            // Redirect the student to Stripe.
            window.location.href = data.url;
        } catch (err) {
            setError(
                err instanceof Error ? err.message : 'Something went wrong',
            );
            setLoadingId(null);
        }
    }

    return (
        <main className="mx-auto max-w-5xl p-8">
            <h1 className="mb-6 text-3xl font-bold">
                Available Classes
            </h1>

            {error && (
                <p className="mb-4 text-red-600">{error}</p>
            )}

            <div className="grid gap-6 md:grid-cols-2">
                {classes.map((cls) => (
                    <div
                        key={cls.id}
                        className="rounded-xl border p-6 shadow-sm"
                    >
                        <h2 className="text-xl font-semibold">
                            {cls.name}
                        </h2>

                        <p className="my-3 text-gray-600">
                            {cls.description}
                        </p>

                        <p className="mb-4 text-2xl font-bold">
                            ${cls.price.toFixed(2)}
                        </p>

                        <button
                            onClick={() => handleCheckout(cls.id)}
                            disabled={loadingId !== null}
                            className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-50"
                        >
                            {loadingId === cls.id
                                ? 'Redirecting...'
                                : 'Enroll Now'}
                        </button>
                    </div>
                ))}
            </div>
        </main>
    );
}