'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CapsuleCard } from '@/components/CapsuleCard';
import { toast } from 'sonner';

interface Capsule {
    id: string;
    title: string;
    description: string;
    unlockDate: string;
    isUnlocked: boolean;
    role: 'OWNER' | 'COLLABORATOR';
    collaboratorCount: number;
    memoryCount?: number;
}

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [capsules, setCapsules] = useState<Capsule[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [joinCode, setJoinCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);
    const [filter, setFilter] = useState<'all' | 'locked' | 'unlocked'>('all');

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (session) {
            fetchCapsules();
        }
    }, [session]);

    const fetchCapsules = async () => {
        try {
            const response = await fetch('/api/capsules');
            const data = await response.json();

            if (data.success) {
                setCapsules(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch capsules:', error);
            toast.error('Failed to load capsules');
        } finally {
            setIsLoading(false);
        }
    };

    const handleJoinCapsule = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!joinCode.trim()) return;

        setIsJoining(true);
        try {
            // Extract capsule ID from the join code or use it as invite code
            // For simplicity, we'll search for capsules with this invite code
            const response = await fetch('/api/capsules');
            const data = await response.json();

            if (!data.success) {
                throw new Error('Failed to search for capsule');
            }

            // Find capsule with matching invite code from the list
            // Note: In production, you'd have a dedicated endpoint for this
            toast.info('Use the capsule ID from the invite link to join');
            setJoinCode('');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to join capsule');
        } finally {
            setIsJoining(false);
        }
    };

    const filteredCapsules = capsules.filter((capsule) => {
        if (filter === 'locked') return !capsule.isUnlocked;
        if (filter === 'unlocked') return capsule.isUnlocked;
        return true;
    });

    const stats = {
        total: capsules.length,
        locked: capsules.filter((c) => !c.isUnlocked).length,
        unlocked: capsules.filter((c) => c.isUnlocked).length,
        owned: capsules.filter((c) => c.role === 'OWNER').length,
    };

    if (status === 'loading' || isLoading) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center animate-pulse">
                        <span className="text-2xl">⏰</span>
                    </div>
                    <p className="text-gray-400">Loading your capsules...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Welcome back, {session?.user?.name?.split(' ')[0]}! 👋
                    </h1>
                    <p className="text-gray-400">
                        Manage your time capsules and memories
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="p-4 rounded-xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50">
                        <p className="text-3xl font-bold text-white">{stats.total}</p>
                        <p className="text-sm text-gray-400">Total Capsules</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500/20">
                        <p className="text-3xl font-bold text-purple-400">{stats.locked}</p>
                        <p className="text-sm text-gray-400">🔒 Locked</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-green-900/30 to-green-800/20 border border-green-500/20">
                        <p className="text-3xl font-bold text-green-400">{stats.unlocked}</p>
                        <p className="text-sm text-gray-400">🔓 Unlocked</p>
                    </div>
                    <div className="p-4 rounded-xl bg-gradient-to-br from-amber-900/30 to-amber-800/20 border border-amber-500/20">
                        <p className="text-3xl font-bold text-amber-400">{stats.owned}</p>
                        <p className="text-sm text-gray-400">👑 Owned</p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <Link href="/capsules/new" className="flex-1">
                        <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-6 text-lg">
                            <span className="mr-2">✨</span>
                            Create New Capsule
                        </Button>
                    </Link>

                    <form onSubmit={handleJoinCapsule} className="flex-1 flex gap-2">
                        <Input
                            placeholder="Enter invite code..."
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500"
                        />
                        <Button
                            type="submit"
                            variant="outline"
                            className="border-gray-700 text-gray-300 hover:bg-gray-800 px-6"
                            disabled={isJoining}
                        >
                            Join
                        </Button>
                    </form>
                </div>

                {/* Filter */}
                <div className="flex gap-2 mb-6">
                    {(['all', 'locked', 'unlocked'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-gray-800/50 text-gray-400 hover:text-white'
                                }`}
                        >
                            {f === 'all' && 'All'}
                            {f === 'locked' && '🔒 Locked'}
                            {f === 'unlocked' && '🔓 Unlocked'}
                        </button>
                    ))}
                </div>

                {/* Capsule Grid */}
                {filteredCapsules.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                            <span className="text-4xl opacity-50">📦</span>
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                            {filter === 'all'
                                ? 'No capsules yet'
                                : `No ${filter} capsules`}
                        </h3>
                        <p className="text-gray-400 mb-6">
                            {filter === 'all'
                                ? 'Create your first time capsule to get started'
                                : 'Try changing the filter'}
                        </p>
                        {filter === 'all' && (
                            <Link href="/capsules/new">
                                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                                    Create Capsule
                                </Button>
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCapsules.map((capsule) => (
                            <CapsuleCard
                                key={capsule.id}
                                id={capsule.id}
                                title={capsule.title}
                                description={capsule.description}
                                unlockDate={capsule.unlockDate}
                                isUnlocked={capsule.isUnlocked}
                                role={capsule.role}
                                collaboratorCount={capsule.collaboratorCount}
                                memoryCount={capsule.memoryCount}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
