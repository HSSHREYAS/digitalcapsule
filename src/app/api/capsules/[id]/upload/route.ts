import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';
import { encrypt } from '@/lib/encryption';
import { uploadToCloudinary, getResourceTypeFromExtension } from '@/lib/cloudinary';

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST - Upload a memory to the capsule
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

        // Check if capsule is already unlocked
        if (capsule.isUnlocked) {
            return NextResponse.json(
                { success: false, error: 'Cannot add memories to an unlocked capsule' },
                { status: 400 }
            );
        }

        const formData = await request.formData();
        const type = formData.get('type') as string;
        const content = formData.get('content') as string | null;
        const file = formData.get('file') as File | null;

        if (!type || !['text', 'image', 'audio', 'video'].includes(type)) {
            return NextResponse.json(
                { success: false, error: 'Invalid memory type' },
                { status: 400 }
            );
        }

        let encryptedContent: string;

        if (type === 'text') {
            if (!content) {
                return NextResponse.json(
                    { success: false, error: 'Text content is required' },
                    { status: 400 }
                );
            }
            encryptedContent = encrypt(content);
        } else {
            // Handle file upload
            if (!file) {
                return NextResponse.json(
                    { success: false, error: 'File is required for non-text memories' },
                    { status: 400 }
                );
            }

            // Validate file size (10MB limit)
            if (file.size > 10 * 1024 * 1024) {
                return NextResponse.json(
                    { success: false, error: 'File size must be less than 10MB' },
                    { status: 400 }
                );
            }

            // Upload to Cloudinary
            const buffer = Buffer.from(await file.arrayBuffer());
            const resourceType = getResourceTypeFromExtension(file.name);

            const uploadResult = await uploadToCloudinary(buffer, file.name, resourceType);

            // Encrypt the URL
            encryptedContent = encrypt(uploadResult.url);
        }

        // Add memory to capsule
        capsule.memories.push({
            type,
            encryptedContent,
            addedBy: userId,
            addedAt: new Date(),
        } as never);

        await capsule.save();

        return NextResponse.json({
            success: true,
            message: 'Memory added successfully',
            data: {
                memoryCount: capsule.memories.length,
            },
        });
    } catch (error) {
        console.error('Upload memory error:', error);
        return NextResponse.json(
            { success: false, error: 'Failed to upload memory' },
            { status: 500 }
        );
    }
}
