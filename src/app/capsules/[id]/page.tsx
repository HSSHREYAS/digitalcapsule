'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { CountdownTimer } from '@/components/CountdownTimer';
import { BlurredPreview } from '@/components/BlurredPreview';
import { MemoryForm } from '@/components/MemoryForm';
import { toast } from 'sonner';

interface Memory {
    id: string;
    type: 'text' | 'image' | 'audio' | 'video';
    content: string | null;
    addedBy: string;
    addedAt: string;
}

interface Collaborator {
    userId: string;
    role: 'OWNER' | 'COLLABORATOR';
    name: string;
    email: string;
    joinedAt: string;
}

interface CapsuleData {
    id: string;
    title: string;
    description: string;
    unlockDate: string;
    isUnlocked: boolean;
    unlockedAt?: string;
    createdAt: string;
    userRole: 'OWNER' | 'COLLABORATOR';
    inviteCode?: string;
    collaborators: Collaborator[];
    memories: Memory[];
    memoryCount: number;
}

export default function CapsuleDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const resolvedParams = use(params);
    const { status } = useSession();
    const router = useRouter();
    const [capsule, setCapsule] = useState<CapsuleData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [inviteCode, setInviteCode] = useState<string | null>(null);
    const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
    const [isUnlocking, setIsUnlocking] = useState(false);
    const [showMemoryForm, setShowMemoryForm] = useState(false);

    const fetchCapsule = useCallback(async () => {
        try {
            const response = await fetch(`/api/capsules/${resolvedParams.id}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch capsule');
            }

            setCapsule(data.data);
            setInviteCode(data.data.inviteCode || null);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to load capsule');
            router.push('/dashboard');
        } finally {
            setIsLoading(false);
        }
    }, [resolvedParams.id, router]);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        } else if (status === 'authenticated') {
            fetchCapsule();
        }
    }, [status, router, fetchCapsule]);

    const handleGenerateInvite = async () => {
        setIsGeneratingInvite(true);
        try {
            const response = await fetch(`/api/capsules/${resolvedParams.id}/invite`, {
                method: 'POST',
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate invite');
            }

            setInviteCode(data.data.inviteCode);
            toast.success('Invite code generated!');
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to generate invite');
        } finally {
            setIsGeneratingInvite(false);
        }
    };

    const handleCopyInvite = () => {
        if (inviteCode) {
            const inviteUrl = `${window.location.origin}/capsules/${resolvedParams.id}/join?code=${inviteCode}`;
            navigator.clipboard.writeText(inviteUrl);
            toast.success('Invite link copied to clipboard!');
        }
    };

    const handleUnlock = async () => {
        setIsUnlocking(true);
        try {
            const response = await fetch(`/api/capsules/${resolvedParams.id}/unlock`, {
                method: 'POST',
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to unlock capsule');
            }

            toast.success('🎉 Capsule unlocked!');
            fetchCapsule();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to unlock capsule');
        } finally {
            setIsUnlocking(false);
        }
    };

    if (status === 'loading' || isLoading) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center animate-pulse">
                        <span className="text-2xl">⏰</span>
                    </div>
                    <p className="text-gray-400">Loading capsule...</p>
                </div>
            </div>
        );
    }

    if (!capsule) {
        return null;
    }

    const canUnlock = new Date(capsule.unlockDate) <= new Date() && !capsule.isUnlocked;

    return (
        <div className="min-h-[calc(100vh-4rem)] py-8">
            {/* Background effects */}
            <div className="fixed inset-0 bg-gradient-to-br from-purple-900/10 via-gray-950 to-blue-900/10 -z-10" />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-3xl font-bold text-white">{capsule.title}</h1>
                                <Badge
                                    variant="outline"
                                    className={
                                        capsule.isUnlocked
                                            ? 'border-green-500/50 text-green-400'
                                            : 'border-purple-500/50 text-purple-400'
                                    }
                                >
                                    {capsule.isUnlocked ? '🔓 Unlocked' : '🔒 Locked'}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge
                                    variant="outline"
                                    className={
                                        capsule.userRole === 'OWNER'
                                            ? 'border-amber-500/50 text-amber-400'
                                            : 'border-blue-500/50 text-blue-400'
                                    }
                                >
                                    {capsule.userRole === 'OWNER' ? '👑 Owner' : '🤝 Collaborator'}
                                </Badge>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            {capsule.userRole === 'OWNER' && !capsule.isUnlocked && (
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button
                                            variant="outline"
                                            className="border-gray-700 text-gray-300 hover:bg-gray-800"
                                        >
                                            👥 Invite
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="bg-gray-900 border-gray-800">
                                        <DialogHeader>
                                            <DialogTitle className="text-white">
                                                Invite Collaborators
                                            </DialogTitle>
                                            <DialogDescription className="text-gray-400">
                                                Share this invite link with friends and family
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4 mt-4">
                                            {inviteCode ? (
                                                <div className="space-y-3">
                                                    <div className="p-3 bg-gray-800 rounded-lg">
                                                        <p className="text-sm text-gray-400 mb-1">Invite Code</p>
                                                        <p className="text-2xl font-mono font-bold text-purple-400">
                                                            {inviteCode}
                                                        </p>
                                                    </div>
                                                    <Button
                                                        onClick={handleCopyInvite}
                                                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                                                    >
                                                        📋 Copy Invite Link
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Button
                                                    onClick={handleGenerateInvite}
                                                    disabled={isGeneratingInvite}
                                                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                                                >
                                                    {isGeneratingInvite ? 'Generating...' : 'Generate Invite Code'}
                                                </Button>
                                            )}
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            )}

                            {canUnlock && (
                                <Button
                                    onClick={handleUnlock}
                                    disabled={isUnlocking}
                                    className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                                >
                                    {isUnlocking ? 'Unlocking...' : '🔓 Unlock Now'}
                                </Button>
                            )}
                        </div>
                    </div>

                    {capsule.description && (
                        <p className="text-gray-400 mb-4">{capsule.description}</p>
                    )}

                    {/* Countdown or Unlock Status */}
                    {!capsule.isUnlocked && (
                        <div className="p-6 rounded-xl bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-500/20">
                            <p className="text-sm text-gray-400 mb-3">⏰ Time until unlock</p>
                            <CountdownTimer unlockDate={capsule.unlockDate} />
                        </div>
                    )}

                    {capsule.isUnlocked && (
                        <div className="p-4 rounded-xl bg-gradient-to-br from-green-900/30 to-emerald-900/30 border border-green-500/20">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">🎉</span>
                                <div>
                                    <p className="text-green-400 font-semibold">Capsule Unlocked!</p>
                                    <p className="text-sm text-gray-400">
                                        Opened on{' '}
                                        {new Date(capsule.unlockedAt || '').toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Collaborators */}
                <div className="mb-8">
                    <h2 className="text-xl font-semibold text-white mb-4">
                        👥 Contributors ({capsule.collaborators.length})
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {capsule.collaborators.map((collaborator) => (
                            <div
                                key={collaborator.userId}
                                className="px-3 py-2 rounded-lg bg-gray-800/50 border border-gray-700/50 flex items-center gap-2"
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                                    {collaborator.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="text-sm text-white">{collaborator.name}</p>
                                    <p className="text-xs text-gray-500">{collaborator.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Memories Section */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-white">
                            💾 Memories ({capsule.memoryCount})
                        </h2>
                        {!capsule.isUnlocked && (
                            <Button
                                onClick={() => setShowMemoryForm(!showMemoryForm)}
                                className="bg-gradient-to-r from-purple-600 to-blue-600"
                            >
                                ✨ Add Memory
                            </Button>
                        )}
                    </div>

                    {/* Memory Form */}
                    {showMemoryForm && !capsule.isUnlocked && (
                        <div className="mb-6 p-6 rounded-xl bg-gray-900/80 border border-gray-800">
                            <h3 className="text-lg font-semibold text-white mb-4">
                                Add a New Memory
                            </h3>
                            <MemoryForm
                                capsuleId={resolvedParams.id}
                                onSuccess={() => {
                                    setShowMemoryForm(false);
                                    fetchCapsule();
                                }}
                            />
                        </div>
                    )}

                    {/* Memory List */}
                    {capsule.memories.length === 0 ? (
                        <div className="text-center py-12 rounded-xl bg-gray-900/50 border border-gray-800">
                            <div className="text-4xl mb-3 opacity-50">📦</div>
                            <p className="text-gray-400">No memories yet</p>
                            <p className="text-sm text-gray-500">
                                {capsule.isUnlocked
                                    ? 'This capsule has no memories'
                                    : 'Add your first memory to this capsule'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {capsule.memories.map((memory, index) => (
                                <div
                                    key={memory.id}
                                    className="p-4 rounded-xl bg-gray-900/50 border border-gray-800"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <Badge variant="outline" className="border-gray-700 text-gray-400">
                                            {memory.type === 'text' && '📝 Text'}
                                            {memory.type === 'image' && '🖼️ Image'}
                                            {memory.type === 'audio' && '🎵 Audio'}
                                            {memory.type === 'video' && '🎬 Video'}
                                        </Badge>
                                        <span className="text-xs text-gray-500">
                                            Memory #{index + 1}
                                        </span>
                                    </div>
                                    <BlurredPreview
                                        type={memory.type}
                                        content={memory.content}
                                        unlockDate={capsule.unlockDate}
                                        isUnlocked={capsule.isUnlocked}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Join Link for sharing */}
                {capsule.userRole === 'OWNER' && inviteCode && !capsule.isUnlocked && (
                    <div className="p-4 rounded-xl bg-gray-900/50 border border-gray-800">
                        <p className="text-sm text-gray-400 mb-2">Share this link with collaborators:</p>
                        <div className="flex gap-2">
                            <Input
                                readOnly
                                value={`${typeof window !== 'undefined' ? window.location.origin : ''}/capsules/${resolvedParams.id}/join?code=${inviteCode}`}
                                className="bg-gray-800 border-gray-700 text-gray-300"
                            />
                            <Button onClick={handleCopyInvite} variant="outline" className="border-gray-700">
                                📋
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
