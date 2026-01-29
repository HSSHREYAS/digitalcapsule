// Type definitions for the Digital Time Capsule application

export type UserRole = 'OWNER' | 'COLLABORATOR';

export interface IUser {
    _id: string;
    email: string;
    name: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface IMemory {
    _id: string;
    type: 'text' | 'image' | 'audio' | 'video';
    encryptedContent: string;
    addedBy: string;
    addedAt: Date;
}

export interface ICollaborator {
    userId: string;
    role: UserRole;
    joinedAt: Date;
}

export interface ICapsule {
    _id: string;
    title: string;
    description: string;
    unlockDate: Date;
    owner: string;
    collaborators: ICollaborator[];
    memories: IMemory[];
    inviteCode?: string;
    isUnlocked: boolean;
    unlockedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

// API Response types
export interface ApiResponse<T = unknown> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Decrypted memory for display
export interface DecryptedMemory {
    _id: string;
    type: 'text' | 'image' | 'audio' | 'video';
    content: string;
    addedBy: string;
    addedAt: Date;
}

// Session user type
export interface SessionUser {
    id: string;
    email: string;
    name: string;
}
