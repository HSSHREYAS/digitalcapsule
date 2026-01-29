import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IMemoryDocument {
    _id: mongoose.Types.ObjectId;
    type: 'text' | 'image' | 'audio' | 'video';
    encryptedContent: string;
    addedBy: mongoose.Types.ObjectId;
    addedAt: Date;
}

export interface ICollaboratorDocument {
    userId: mongoose.Types.ObjectId;
    role: 'OWNER' | 'COLLABORATOR';
    joinedAt: Date;
}

export interface ICapsuleDocument extends Document {
    _id: mongoose.Types.ObjectId;
    title: string;
    description: string;
    unlockDate: Date;
    owner: mongoose.Types.ObjectId;
    collaborators: ICollaboratorDocument[];
    memories: IMemoryDocument[];
    inviteCode?: string;
    isUnlocked: boolean;
    unlockedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const MemorySchema = new Schema<IMemoryDocument>(
    {
        type: {
            type: String,
            enum: ['text', 'image', 'audio', 'video'],
            required: true,
        },
        encryptedContent: {
            type: String,
            required: true,
        },
        addedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        addedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: true }
);

const CollaboratorSchema = new Schema<ICollaboratorDocument>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        role: {
            type: String,
            enum: ['OWNER', 'COLLABORATOR'],
            required: true,
        },
        joinedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const CapsuleSchema = new Schema<ICapsuleDocument>(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
            minlength: [3, 'Title must be at least 3 characters'],
            maxlength: [100, 'Title cannot exceed 100 characters'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [500, 'Description cannot exceed 500 characters'],
            default: '',
        },
        unlockDate: {
            type: Date,
            required: [true, 'Unlock date is required'],
            validate: {
                validator: function (v: Date) {
                    // Allow past dates for testing, but normally should be future
                    return v instanceof Date && !isNaN(v.getTime());
                },
                message: 'Unlock date must be a valid date',
            },
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        collaborators: {
            type: [CollaboratorSchema],
            default: [],
        },
        memories: {
            type: [MemorySchema],
            default: [],
        },
        inviteCode: {
            type: String,
            unique: true,
            sparse: true, // Allow multiple null values
        },
        isUnlocked: {
            type: Boolean,
            default: false,
        },
        unlockedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Index for efficient queries
CapsuleSchema.index({ owner: 1 });
CapsuleSchema.index({ 'collaborators.userId': 1 });
CapsuleSchema.index({ unlockDate: 1, isUnlocked: 1 });

// Prevent model recompilation in development
const Capsule: Model<ICapsuleDocument> =
    mongoose.models.Capsule || mongoose.model<ICapsuleDocument>('Capsule', CapsuleSchema);

export default Capsule;
