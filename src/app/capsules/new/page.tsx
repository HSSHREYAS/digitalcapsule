'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function NewCapsulePage() {
    const { status } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        unlockDate: '',
        initialMemory: '',
    });

    // Calculate minimum date (tomorrow)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDate = tomorrow.toISOString().split('T')[0];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.title.trim()) {
            toast.error('Please enter a title');
            return;
        }

        if (!formData.unlockDate) {
            toast.error('Please select an unlock date');
            return;
        }

        setIsLoading(true);

        try {
            const memories = formData.initialMemory.trim()
                ? [{ type: 'text' as const, content: formData.initialMemory }]
                : [];

            const response = await fetch('/api/capsules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    unlockDate: new Date(formData.unlockDate).toISOString(),
                    memories,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create capsule');
            }

            toast.success('Time capsule created! 🎉');
            router.push(`/capsules/${data.data.id}`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to create capsule');
        } finally {
            setIsLoading(false);
        }
    };

    if (status === 'loading') {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Loading...</div>
            </div>
        );
    }

    if (status === 'unauthenticated') {
        router.push('/login');
        return null;
    }

    return (
        <div className="min-h-[calc(100vh-4rem)] py-8">
            {/* Background effects */}
            <div className="fixed inset-0 bg-gradient-to-br from-purple-900/10 via-gray-950 to-blue-900/10 -z-10" />
            <div className="fixed top-1/4 left-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl -z-10" />
            <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -z-10" />

            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <Card className="bg-gray-900/80 backdrop-blur-lg border-gray-800">
                    <CardHeader className="text-center">
                        <div className="mx-auto mb-4 w-16 h-16 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-3xl">
                            ✨
                        </div>
                        <CardTitle className="text-2xl font-bold text-white">
                            Create Time Capsule
                        </CardTitle>
                        <CardDescription className="text-gray-400">
                            Lock your memories and set a future date to unlock them
                        </CardDescription>
                    </CardHeader>

                    <form onSubmit={handleSubmit}>
                        <CardContent className="space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title" className="text-gray-300">
                                    Title *
                                </Label>
                                <Input
                                    id="title"
                                    placeholder="My 2025 Time Capsule"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    required
                                    className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-gray-300">
                                    Description
                                </Label>
                                <Textarea
                                    id="description"
                                    placeholder="A collection of memories from this special year..."
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 min-h-[100px]"
                                />
                            </div>

                            {/* Unlock Date */}
                            <div className="space-y-2">
                                <Label htmlFor="unlockDate" className="text-gray-300">
                                    Unlock Date *
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="unlockDate"
                                        type="date"
                                        min={minDate}
                                        value={formData.unlockDate}
                                        onChange={(e) =>
                                            setFormData({ ...formData, unlockDate: e.target.value })
                                        }
                                        required
                                        className="bg-gray-800/50 border-gray-700 text-white focus:border-purple-500"
                                    />
                                </div>
                                <p className="text-xs text-gray-500">
                                    Your capsule will automatically unlock on this date
                                </p>
                            </div>

                            {/* Initial Memory */}
                            <div className="space-y-2">
                                <Label htmlFor="initialMemory" className="text-gray-300">
                                    First Memory (Optional)
                                </Label>
                                <Textarea
                                    id="initialMemory"
                                    placeholder="Start with your first memory... Write a letter to your future self!"
                                    value={formData.initialMemory}
                                    onChange={(e) =>
                                        setFormData({ ...formData, initialMemory: e.target.value })
                                    }
                                    className="bg-gray-800/50 border-gray-700 text-white placeholder:text-gray-500 focus:border-purple-500 min-h-[120px]"
                                />
                            </div>

                            {/* Preview */}
                            {formData.unlockDate && (
                                <div className="p-4 rounded-lg bg-gradient-to-br from-purple-900/30 to-blue-900/30 border border-purple-500/20">
                                    <p className="text-sm text-gray-400 mb-1">Your capsule will unlock on:</p>
                                    <p className="text-lg font-semibold text-purple-300">
                                        {new Date(formData.unlockDate).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </p>
                                </div>
                            )}

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-6 text-lg"
                                disabled={isLoading}
                            >
                                {isLoading ? (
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
                                        Creating Capsule...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        <span>🔒</span>
                                        Create & Lock Capsule
                                    </span>
                                )}
                            </Button>
                        </CardContent>
                    </form>
                </Card>
            </div>
        </div>
    );
}
