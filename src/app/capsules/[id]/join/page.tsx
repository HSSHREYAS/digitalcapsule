'use client';

import { useEffect, useState, use, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

function JoinCapsuleContent({ capsuleId }: { capsuleId: string }) {
    const { data: session, status } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [inviteCode, setInviteCode] = useState(searchParams.get('code') || '');
    const [isJoining, setIsJoining] = useState(false);

    useEffect(() => {
        if (status === 'unauthenticated') {
            // Store the intended destination and redirect to login
            sessionStorage.setItem('redirectAfterLogin', window.location.href);
            router.push('/login');
        }
    }, [status, router]);

    const handleJoin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!inviteCode.trim()) {
            toast.error('Please enter an invite code');
            return;
        }

        setIsJoining(true);

        try {
            const response = await fetch(`/api/capsules/${capsuleId}/join`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ inviteCode: inviteCode.toUpperCase() }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to join capsule');
            }

            toast.success('Successfully joined the capsule! 🎉');
            router.push(`/capsules/${capsuleId}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to join capsule');
        } finally {
            setIsJoining(false);
        }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
            {/* Background effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/10 via-gray-950 to-blue-900/10 -z-10" />
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl -z-10" />

            <Card className="w-full max-w-md bg-gray-900/80 backdrop-blur-lg border-gray-800">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-2xl">
                        👥
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                        Join Time Capsule
                    </CardTitle>
                    <CardDescription className="text-gray-400">
                        Enter the invite code to join this capsule
                    </CardDescription>
                </CardHeader>

                <form onSubmit={handleJoin}>
                    <CardContent className="space-y-4">
                        {session && (
                            <div className="p-3 rounded-lg bg-gray-800/50 border border-gray-700/50">
                                <p className="text-sm text-gray-400">Joining as:</p>
                                <p className="text-white font-medium">{session.user?.name}</p>
                            </div>
                        )}

                        <div className="space-y-2">
                            <Input
                                placeholder="Enter invite code"
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                                className="bg-gray-800/50 border-gray-700 text-white text-center text-2xl font-mono tracking-widest placeholder:text-gray-600 placeholder:text-base placeholder:font-normal placeholder:tracking-normal focus:border-purple-500"
                                maxLength={8}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-5"
                            disabled={isJoining}
                        >
                            {isJoining ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                            fill="none"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                        />
                                    </svg>
                                    Joining...
                                </span>
                            ) : (
                                'Join Capsule'
                            )}
                        </Button>
                    </CardContent>
                </form>
            </Card>
        </div>
    );
}

export default function JoinCapsulePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const resolvedParams = use(params);

    return (
        <Suspense
            fallback={
                <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                    <div className="animate-pulse text-gray-400">Loading...</div>
                </div>
            }
        >
            <JoinCapsuleContent capsuleId={resolvedParams.id} />
        </Suspense>
    );
}
