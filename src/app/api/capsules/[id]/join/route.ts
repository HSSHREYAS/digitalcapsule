import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';

interface RouteParams {
    params: Promise<{ id: string }>;
}

const joinSchema = z.object({
    inviteCode: z.string().min(1, 'Invite code is required'),
});

// POST - Join a capsule using invite code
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
        const body = await request.json();
        const { inviteCode } = joinSchema.parse(body);

        await connectDB();

        const capsule = await Capsule.findById(id);

        if (!capsule) {
            return NextResponse.json(
                { success: false, error: 'Capsule not found' },
                { status: 404 }
            );
        }

        // Verify invite code
        if (!capsule.inviteCode || capsule.inviteCode !== inviteCode) {
            return NextResponse.json(
                { success: false, error: 'Invalid invite code' },
                { status: 400 }
            );
        }

        // Check if capsule is already unlocked
        if (capsule.isUnlocked) {
            return NextResponse.json(
                { success: false, error: 'Cannot join an unlocked capsule' },
                { status: 400 }
            );
        }

        // Check if user is already a collaborator
        const isAlreadyMember = capsule.collaborators.some(
            (c) => c.userId.toString() === userId
        );

        if (isAlreadyMember) {
            return NextResponse.json(
                { success: false, error: 'You are already a member of this capsule' },
                { status: 400 }
            );
        }

        // Add user as collaborator
        capsule.collaborators.push({
            userId: userId,
            role: 'COLLABORATOR',
            joinedAt: new Date(),
        } as never);

        await capsule.save();

        return NextResponse.json({
            success: true,
            message: 'Successfully joined the capsule',
            data: {
                capsuleId: capsule._id.toString(),
                title: capsule.title,
            },
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { success: false, error: error.issues[0].message },
                { status: 400 }
            );
        }

        console.error('Join capsule error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to join capsule' },
            { status: 500 }
        );
    }
}
