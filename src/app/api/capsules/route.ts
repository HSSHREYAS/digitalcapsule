import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';
import { encrypt } from '@/lib/encryption';

const createCapsuleSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(100),
    description: z.string().max(500).optional().default(''),
    unlockDate: z.string().transform((str) => new Date(str)),
    memories: z.array(z.object({
        type: z.enum(['text', 'image', 'audio', 'video']),
        content: z.string(),
    })).optional().default([]),
});

// POST - Create a new capsule
export async function POST(request: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        const body = await request.json();
        const validatedData = createCapsuleSchema.parse(body);

        await connectDB();

        // Encrypt memories if provided
        const encryptedMemories = validatedData.memories.map((memory) => ({
            type: memory.type,
            encryptedContent: encrypt(memory.content),
            addedBy: userId,
            addedAt: new Date(),
        }));

        // Create capsule
        const capsule = await Capsule.create({
            title: validatedData.title,
            description: validatedData.description,
            unlockDate: validatedData.unlockDate,
            owner: userId,
            collaborators: [
                {
                    userId: userId,
                    role: 'OWNER',
                    joinedAt: new Date(),
                },
            ],
            memories: encryptedMemories,
            isUnlocked: false,
        });

        return NextResponse.json(
            {
                success: true,
                message: 'Capsule created successfully',
                data: {
                    id: capsule._id.toString(),
                    title: capsule.title,
                    unlockDate: capsule.unlockDate,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { success: false, error: error.issues[0].message },
                { status: 400 }
            );
        }

        console.error('Create capsule error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to create capsule' },
            { status: 500 }
        );
    }
}

// GET - List user's capsules
export async function GET() {
    try {
        const session = await auth();

        if (!session?.user?.id) {
            return NextResponse.json(
                { success: false, error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        await connectDB();

        // Find capsules where user is owner or collaborator
        const capsules = await Capsule.find({
            $or: [
                { owner: userId },
                { 'collaborators.userId': userId },
            ],
        })
            .select('-memories')
            .sort({ createdAt: -1 })
            .lean();

        // Transform data for response
        const capsulesData = capsules.map((capsule) => {
            const collaborator = capsule.collaborators.find(
                (c) => c.userId.toString() === userId
            );

            return {
                id: capsule._id.toString(),
                title: capsule.title,
                description: capsule.description,
                unlockDate: capsule.unlockDate,
                isUnlocked: capsule.isUnlocked,
                unlockedAt: capsule.unlockedAt,
                role: collaborator?.role || 'OWNER',
                collaboratorCount: capsule.collaborators.length,
                createdAt: capsule.createdAt,
            };
        });

        return NextResponse.json({
            success: true,
            data: capsulesData,
        });
    } catch (error) {
        console.error('List capsules error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to fetch capsules' },
            { status: 500 }
        );
    }
}
