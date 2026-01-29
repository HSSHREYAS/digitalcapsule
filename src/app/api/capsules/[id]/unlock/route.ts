import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST - Manually unlock a capsule (if unlock date has passed)
export async function POST(request: NextRequest, { params }: RouteParams) {
    try {
        const session = await auth();
        const { id } = await params;

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        await connectDB();

        const capsule = await Capsule.findById(id);

        if (!capsule) {
            return NextResponse.json(
                { success: false, error: 'Capsule not found' },
                { status: 404 }
            );
        }

        // Check if user has access
        const isOwner = capsule.owner.toString() === userId;
        const isCollaborator = capsule.collaborators.some(
            (c) => c.userId.toString() === userId
        );

        if (!isOwner && !isCollaborator) {
            return NextResponse.json(
                { success: false, error: 'Access denied' },
                { status: 403 }
            );
        }

        // Check if already unlocked
        if (capsule.isUnlocked) {
            return NextResponse.json({
                success: true,
                message: 'Capsule is already unlocked',
                data: {
                    isUnlocked: true,
                    unlockedAt: capsule.unlockedAt,
                },
            });
        }

        // Check if unlock date has passed
        const now = new Date();
        if (capsule.unlockDate > now) {
            const timeRemaining = capsule.unlockDate.getTime() - now.getTime();
            const daysRemaining = Math.ceil(timeRemaining / (1000 * 60 * 60 * 24));

            return NextResponse.json(
                {
                    success: false,
                    error: `Capsule cannot be unlocked yet. ${daysRemaining} day(s) remaining.`,
                },
                { status: 400 }
            );
        }

        // Unlock the capsule
        capsule.isUnlocked = true;
        capsule.unlockedAt = now;
        await capsule.save();

        return NextResponse.json({
            success: true,
            message: 'Capsule unlocked successfully!',
            data: {
                isUnlocked: true,
                unlockedAt: now,
            },
        });
    } catch (error) {
        console.error('Unlock capsule error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to unlock capsule' },
            { status: 500 }
        );
    }
}
