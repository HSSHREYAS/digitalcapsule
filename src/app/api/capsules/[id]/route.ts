import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';
import User from '@/models/User';
import { decrypt } from '@/lib/encryption';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET - Get single capsule with details
export async function GET(request: NextRequest, { params }: RouteParams) {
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

        // Get user role
        const userRole = isOwner
            ? 'OWNER'
            : capsule.collaborators.find((c) => c.userId.toString() === userId)
                ?.role || 'COLLABORATOR';

        // Fetch collaborator details
        const collaboratorIds = capsule.collaborators.map((c) => c.userId);
        const users = await User.find({ _id: { $in: collaboratorIds } }).select(
            'name email'
        );

        const collaboratorsWithDetails = capsule.collaborators.map((c) => {
            const user = users.find((u) => u._id.toString() === c.userId.toString());
            return {
                userId: c.userId.toString(),
                role: c.role,
                joinedAt: c.joinedAt,
                name: user?.name || 'Unknown',
                email: user?.email || '',
            };
        });

        // Decrypt memories if unlocked, otherwise return blurred/encrypted info
        let memoriesData;
        if (capsule.isUnlocked) {
            memoriesData = capsule.memories.map((m) => ({
                id: m._id.toString(),
                type: m.type,
                content: decrypt(m.encryptedContent),
                addedBy: m.addedBy.toString(),
                addedAt: m.addedAt,
            }));
        } else {
            // Return memory metadata without content
            memoriesData = capsule.memories.map((m) => ({
                id: m._id.toString(),
                type: m.type,
                content: null, // Hidden until unlocked
                addedBy: m.addedBy.toString(),
                addedAt: m.addedAt,
            }));
        }

        return NextResponse.json({
            success: true,
            data: {
                id: capsule._id.toString(),
                title: capsule.title,
                description: capsule.description,
                unlockDate: capsule.unlockDate,
                isUnlocked: capsule.isUnlocked,
                unlockedAt: capsule.unlockedAt,
                createdAt: capsule.createdAt,
                userRole,
                inviteCode: isOwner ? capsule.inviteCode : undefined,
                collaborators: collaboratorsWithDetails,
                memories: memoriesData,
                memoryCount: capsule.memories.length,
            },
        });
    } catch (error) {
        console.error('Get capsule error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch capsule' },
            { status: 500 }
        );
    }
}
