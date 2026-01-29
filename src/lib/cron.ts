import cron from 'node-cron';
import { connectDB } from '@/lib/db';
import Capsule from '@/models/Capsule';
import User from '@/models/User';
import { sendCapsuleUnlockedEmail } from '@/lib/mail';

let isSchedulerRunning = false;

/**
 * Check and unlock capsules whose unlock date has passed
 * This function can be called by the cron job or via API for testing
 */
export async function checkAndUnlockCapsules(): Promise<{
    checked: number;
    unlocked: number;
    errors: number;
}> {
    await connectDB();

    const now = new Date();
    let unlocked = 0;
    let errors = 0;

    // Find all capsules that should be unlocked
    const capsulesToUnlock = await Capsule.find({
        isUnlocked: false,
        unlockDate: { $lte: now },
    });

    console.log(`[CRON] Found ${capsulesToUnlock.length} capsules to unlock`);

    for (const capsule of capsulesToUnlock) {
        try {
            // Unlock the capsule
            capsule.isUnlocked = true;
            capsule.unlockedAt = now;
            await capsule.save();

            // Send notification to owner
            const owner = await User.findById(capsule.owner);
            if (owner) {
                await sendCapsuleUnlockedEmail(
                    owner.email,
                    capsule.title,
                    capsule._id.toString()
                );
            }

            // Send notifications to collaborators
            for (const collaborator of capsule.collaborators) {
                const user = await User.findById(collaborator.userId);
                if (user) {
                    await sendCapsuleUnlockedEmail(
                        user.email,
                        capsule.title,
                        capsule._id.toString()
                    );
                }
            }

            unlocked++;
            console.log(`[CRON] Unlocked capsule: ${capsule.title} (${capsule._id})`);
        } catch (error) {
            errors++;
            console.error(`[CRON] Error unlocking capsule ${capsule._id}:`, error);
        }
    }

    return {
        checked: capsulesToUnlock.length,
        unlocked,
        errors,
    };
}

/**
 * Start the cron scheduler for development
 * Runs every day at midnight
 */
export function startCronScheduler(): void {
    if (isSchedulerRunning) {
        console.log('[CRON] Scheduler already running');
        return;
    }

    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        console.log('[CRON] Running daily capsule unlock check...');
        try {
            const result = await checkAndUnlockCapsules();
            console.log(`[CRON] Complete - Checked: ${result.checked}, Unlocked: ${result.unlocked}, Errors: ${result.errors}`);
        } catch (error) {
            console.error('[CRON] Failed to run unlock check:', error);
        }
    });

    // Also run every minute in development for testing
    if (process.env.NODE_ENV === 'development') {
        cron.schedule('* * * * *', async () => {
            console.log('[CRON] Running minute check (dev mode)...');
            try {
                await checkAndUnlockCapsules();
            } catch (error) {
                console.error('[CRON] Dev check failed:', error);
            }
        });
    }

    isSchedulerRunning = true;
    console.log('[CRON] Scheduler started');
}

/**
 * Stop the cron scheduler
 */
export function stopCronScheduler(): void {
    // Note: node-cron doesn't have a built-in way to stop all tasks
    // In a production app, you'd keep references to scheduled tasks
    isSchedulerRunning = false;
    console.log('[CRON] Scheduler stopped');
}
