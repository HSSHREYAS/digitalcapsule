'use client';

import { useMemo } from 'react';
import Image from 'next/image';

interface BlurredPreviewProps {
    type: 'text' | 'image' | 'audio' | 'video';
    content?: string | null;
    unlockDate: Date | string;
    isUnlocked: boolean;
    className?: string;
}

export function BlurredPreview({
    type,
    content,
    unlockDate,
    isUnlocked,
    className = '',
}: BlurredPreviewProps) {
    // Calculate blur amount based on time remaining
    const blurAmount = useMemo(() => {
        if (isUnlocked) return 0;

        const now = new Date().getTime();
        const target = new Date(unlockDate).getTime();
        const diff = target - now;

        if (diff <= 0) return 0;

        // Max blur is 20px, decreases as unlock date approaches
        // Blur starts reducing in the last 7 days
        const sevenDays = 7 * 24 * 60 * 60 * 1000;

        if (diff >= sevenDays) return 20;

        return Math.ceil((diff / sevenDays) * 20);
    }, [unlockDate, isUnlocked]);

    if (isUnlocked && content) {
        return (
            <div className={className}>
                {type === 'text' && (
                    <div className="p-4 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-lg border border-gray-700/50">
                        <p className="text-gray-100 whitespace-pre-wrap">{content}</p>
                    </div>
                )}
                {type === 'image' && (
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image
                            src={content}
                            alt="Memory"
                            fill
                            className="object-cover"
                            unoptimized
                        />
                    </div>
                )}
                {type === 'audio' && (
                    <div className="p-4 bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-lg border border-gray-700/50">
                        <audio controls className="w-full">
                            <source src={content} />
                            Your browser does not support the audio element.
                        </audio>
                    </div>
                )}
                {type === 'video' && (
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                        <video controls className="w-full h-full">
                            <source src={content} />
                            Your browser does not support the video element.
                        </video>
                    </div>
                )}
            </div>
        );
    }

    // Blurred preview for locked content
    return (
        <div className={`relative ${className}`}>
            <div
                className="p-6 bg-gradient-to-br from-purple-900/30 to-blue-900/30 rounded-lg border border-purple-500/20 min-h-[120px] flex flex-col items-center justify-center gap-3"
                style={{
                    backdropFilter: `blur(${blurAmount}px)`,
                }}
            >
                <div className="text-4xl opacity-50">
                    {type === 'text' && '📝'}
                    {type === 'image' && '🖼️'}
                    {type === 'audio' && '🎵'}
                    {type === 'video' && '🎬'}
                </div>

                <div className="text-center">
                    <p className="text-gray-400 text-sm">
                        {type.charAt(0).toUpperCase() + type.slice(1)} Memory
                    </p>
                    <p className="text-purple-400 text-xs mt-1">
                        {blurAmount > 0 ? `Blur: ${blurAmount}px` : 'Ready to reveal!'}
                    </p>
                </div>

                {/* Decorative blur overlay */}
                <div
                    className="absolute inset-0 rounded-lg bg-gradient-to-br from-purple-500/5 to-blue-500/5"
                    style={{
                        filter: `blur(${blurAmount / 2}px)`,
                    }}
                />

                {/* Lock icon */}
                {blurAmount > 0 && (
                    <div className="absolute top-3 right-3 text-purple-400/50">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    </div>
                )}
            </div>
        </div>
    );
}
