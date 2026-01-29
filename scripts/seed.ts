// Seed script for Digital Time Capsule
// Run with: npx tsx scripts/seed.ts

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import 'dotenv/config';

// MongoDB User Schema (inline for script)
const UserSchema = new mongoose.Schema(
    {
        email: { type: String, required: true, unique: true, lowercase: true },
        name: { type: String, required: true },
        password: { type: String, required: true },
    },
    { timestamps: true }
);

// MongoDB Memory Schema
const MemorySchema = new mongoose.Schema({
    type: { type: String, enum: ['text', 'image', 'audio', 'video'], required: true },
    encryptedContent: { type: String, required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    addedAt: { type: Date, default: Date.now },
});

// MongoDB Collaborator Schema
const CollaboratorSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['OWNER', 'COLLABORATOR'], required: true },
    joinedAt: { type: Date, default: Date.now },
});

// MongoDB Capsule Schema
const CapsuleSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, default: '' },
        unlockDate: { type: Date, required: true },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        collaborators: { type: [CollaboratorSchema], default: [] },
        memories: { type: [MemorySchema], default: [] },
        inviteCode: { type: String, unique: true, sparse: true },
        isUnlocked: { type: Boolean, default: false },
        unlockedAt: { type: Date },
    },
    { timestamps: true }
);

// Encryption function
function encrypt(text: string): string {
    const ALGORITHM = 'aes-256-cbc';
    const IV_LENGTH = 16;
    const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
}

async function seed() {
    console.log('🌱 Starting seed...\n');

    // Check required environment variables
    if (!process.env.MONGODB_URI) {
        console.error('❌ MONGODB_URI is not set in .env.local');
        process.exit(1);
    }
    if (!process.env.ENCRYPTION_KEY) {
        console.error('❌ ENCRYPTION_KEY is not set in .env.local');
        process.exit(1);
    }

    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get or create models
    const User = mongoose.models.User || mongoose.model('User', UserSchema);
    const Capsule = mongoose.models.Capsule || mongoose.model('Capsule', CapsuleSchema);

    // Clear existing data (optional - comment out in production)
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Capsule.deleteMany({});
    console.log('✅ Data cleared\n');

    // Create test users
    console.log('👤 Creating test users...');

    const hashedPassword = await bcrypt.hash('password123', 12);

    const user1 = await User.create({
        email: 'alice@example.com',
        name: 'Alice Johnson',
        password: hashedPassword,
    });
    console.log(`  ✅ Created user: ${user1.email}`);

    const user2 = await User.create({
        email: 'bob@example.com',
        name: 'Bob Smith',
        password: hashedPassword,
    });
    console.log(`  ✅ Created user: ${user2.email}`);

    const user3 = await User.create({
        email: 'charlie@example.com',
        name: 'Charlie Brown',
        password: hashedPassword,
    });
    console.log(`  ✅ Created user: ${user3.email}\n`);

    // Create time capsules
    console.log('📦 Creating time capsules...');

    // Capsule 1: Future unlock (7 days from now)
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);

    const capsule1 = await Capsule.create({
        title: 'Summer Memories 2025',
        description: 'A collection of our best summer memories to open next week',
        unlockDate: futureDate,
        owner: user1._id,
        collaborators: [
            { userId: user1._id, role: 'OWNER', joinedAt: new Date() },
            { userId: user2._id, role: 'COLLABORATOR', joinedAt: new Date() },
        ],
        memories: [
            {
                type: 'text',
                encryptedContent: encrypt('Dear future me, I hope you are having an amazing day! Remember how excited we were creating this capsule?'),
                addedBy: user1._id,
                addedAt: new Date(),
            },
            {
                type: 'text',
                encryptedContent: encrypt('Hey Alice! This summer has been incredible. Cant wait to look back on this together!'),
                addedBy: user2._id,
                addedAt: new Date(),
            },
        ],
        inviteCode: 'SUMMER25',
        isUnlocked: false,
    });
    console.log(`  ✅ Created capsule: "${capsule1.title}" (unlocks in 7 days)`);

    // Capsule 2: Past unlock date (should be unlockable)
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);

    const capsule2 = await Capsule.create({
        title: 'New Years Resolutions',
        description: 'Goals and hopes for the new year - ready to be revealed!',
        unlockDate: pastDate,
        owner: user1._id,
        collaborators: [
            { userId: user1._id, role: 'OWNER', joinedAt: new Date() },
        ],
        memories: [
            {
                type: 'text',
                encryptedContent: encrypt('My resolution: Learn to cook at least 10 new recipes this year!'),
                addedBy: user1._id,
                addedAt: new Date(),
            },
            {
                type: 'text',
                encryptedContent: encrypt('I want to read at least 24 books - thats 2 per month!'),
                addedBy: user1._id,
                addedAt: new Date(),
            },
        ],
        isUnlocked: false,
    });
    console.log(`  ✅ Created capsule: "${capsule2.title}" (ready to unlock)`);

    // Capsule 3: Already unlocked
    const unlockedDate = new Date();
    unlockedDate.setMonth(unlockedDate.getMonth() - 1);

    const capsule3 = await Capsule.create({
        title: 'Birthday Wishes 2024',
        description: 'Birthday messages from friends and family',
        unlockDate: unlockedDate,
        owner: user2._id,
        collaborators: [
            { userId: user2._id, role: 'OWNER', joinedAt: new Date() },
            { userId: user1._id, role: 'COLLABORATOR', joinedAt: new Date() },
            { userId: user3._id, role: 'COLLABORATOR', joinedAt: new Date() },
        ],
        memories: [
            {
                type: 'text',
                encryptedContent: encrypt('Happy Birthday Bob! Wishing you all the best! - Alice'),
                addedBy: user1._id,
                addedAt: new Date(),
            },
            {
                type: 'text',
                encryptedContent: encrypt('Yo Bob! Hope you have an awesome birthday, man! - Charlie'),
                addedBy: user3._id,
                addedAt: new Date(),
            },
        ],
        isUnlocked: true,
        unlockedAt: unlockedDate,
    });
    console.log(`  ✅ Created capsule: "${capsule3.title}" (already unlocked)`);

    // Capsule 4: Far future
    const farFuture = new Date();
    farFuture.setFullYear(farFuture.getFullYear() + 1);

    const capsule4 = await Capsule.create({
        title: 'Letters to My Future Self',
        description: 'A personal time capsule to open in one year',
        unlockDate: farFuture,
        owner: user3._id,
        collaborators: [
            { userId: user3._id, role: 'OWNER', joinedAt: new Date() },
        ],
        memories: [
            {
                type: 'text',
                encryptedContent: encrypt('Dear future Charlie, I hope you have achieved all your dreams. Remember to stay true to yourself!'),
                addedBy: user3._id,
                addedAt: new Date(),
            },
        ],
        isUnlocked: false,
    });
    console.log(`  ✅ Created capsule: "${capsule4.title}" (unlocks in 1 year)\n`);

    // Summary
    console.log('📊 Seed Summary:');
    console.log('────────────────────────────────────');
    console.log(`  👤 Users created: 3`);
    console.log(`  📦 Capsules created: 4`);
    console.log();
    console.log('🔐 Test Credentials:');
    console.log('────────────────────────────────────');
    console.log('  Email: alice@example.com');
    console.log('  Password: password123');
    console.log();
    console.log('  Email: bob@example.com');
    console.log('  Password: password123');
    console.log();
    console.log('  Email: charlie@example.com');
    console.log('  Password: password123');
    console.log();
    console.log('🎯 Invite Code: SUMMER25');
    console.log('────────────────────────────────────');
    console.log();
    console.log('✨ Seed completed successfully!\n');

    await mongoose.disconnect();
}

seed().catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
});
