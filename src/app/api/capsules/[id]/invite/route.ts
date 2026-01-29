import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';
import { v4 as uuidv4 } from 'uuid';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST - Generate an invite code for the capsule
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

        // Only owner can generate invite codes
        if (capsule.owner.toString() !== userId) {
            return NextResponse.json(
                { success: false, error: 'Only the owner can generate invite codes' },
                { status: 403 }
            );
        }

        // Check if capsule is already unlocked
        if (capsule.isUnlocked) {
            return NextResponse.json(
                { success: false, error: 'Cannot invite to an unlocked capsule' },
                { status: 400 }
            );
        }

        // Generate a new invite code (short UUID for easier sharing)
        const inviteCode = uuidv4().split('-')[0].toUpperCase();

        capsule.inviteCode = inviteCode;
        await capsule.save();

        return NextResponse.json({
            success: true,
            message: 'Invite code generated successfully',
            data: {
                inviteCode,
            },
        });
    } catch (error) {
        console.error('Generate invite error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to generate invite code' },
            { status: 500 }
        );
    }
}
