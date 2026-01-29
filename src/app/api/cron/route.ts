import { NextResponse } from 'next/server';
import { checkAndUnlockCapsules } from '@/lib/cron';

// GET - Trigger cron job manually (for testing and Vercel Cron)
export async function GET() {
    try {
        console.log('[API/CRON] Manual cron trigger received');

        const result = await checkAndUnlockCapsules();

        return NextResponse.json({
            success: true,
            message: 'Cron job completed',
            data: {
                checked: result.checked,
                unlocked: result.unlocked,
                errors: result.errors,
                timestamp: new Date().toISOString(),
            },
        });
    } catch (error) {
        console.error('[API/CRON] Cron job failed:', error);
        return NextResponse.json(
            { success: false, error: 'Cron job failed' },
            { status: 500 }
        );
    }
}
