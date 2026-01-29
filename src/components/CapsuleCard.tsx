'use client';

import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CountdownTimer } from './CountdownTimer';

interface CapsuleCardProps {
    id: string;
    title: string;
    description?: string;
    unlockDate: Date | string;
    isUnlocked: boolean;
    role: 'OWNER' | 'COLLABORATOR';
    collaboratorCount: number;
    memoryCount?: number;
}

export function CapsuleCard({
    id,
    title,
    description,
    unlockDate,
    isUnlocked,
    role,
    collaboratorCount,
    memoryCount = 0,
}: CapsuleCardProps) {
    return (
        <Link href={`/capsules/${id}`}>
            <Card className="group relative overflow-hidden bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer h-full">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                {/* Status indicator */}
                <div className="absolute top-0 right-0 w-24 h-24">
                    <div
                        className={`absolute transform rotate-45 text-center text-xs font-semibold py-1 right-[-35px] top-[32px] w-[120px] ${isUnlocked
                                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                                : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                            }`}
                    >
                        {isUnlocked ? '🔓 Open' : '🔒 Locked'}
                    </div>
                </div>

                <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2 pr-12">
                        <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                            {title}
                        </h3>
                    </div>
                    <Badge
                        variant="outline"
                        className={`w-fit mt-2 ${role === 'OWNER'
                                ? 'border-amber-500/50 text-amber-400'
                                : 'border-blue-500/50 text-blue-400'
                            }`}
                    >
                        {role === 'OWNER' ? '👑 Owner' : '🤝 Collaborator'}
                    </Badge>
                </CardHeader>

                <CardContent className="pb-4">
                    {description && (
                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{description}</p>
                    )}

                    {!isUnlocked && (
                        <div className="mb-4">
                            <p className="text-xs text-gray-500 mb-2">Opens in</p>
                            <CountdownTimer unlockDate={unlockDate} />
                        </div>
                    )}

                    {isUnlocked && (
                        <div className="flex items-center gap-2 text-green-400 mb-4">
                            <span className="text-2xl">✨</span>
                            <span className="font-medium">Unlocked & Ready!</span>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="border-t border-gray-700/50 pt-4">
                    <div className="flex items-center justify-between w-full text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                            <span>👥</span>
                            <span>{collaboratorCount} member{collaboratorCount !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <span>💾</span>
                            <span>{memoryCount} memor{memoryCount !== 1 ? 'ies' : 'y'}</span>
                        </div>
                    </div>
                </CardFooter>
            </Card>
        </Link>
    );
}
