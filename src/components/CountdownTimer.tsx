'use client';

import { useEffect, useState, useCallback } from 'react';

interface CountdownTimerProps {
    unlockDate: Date | string;
    className?: string;
    onUnlock?: () => void;
}

interface TimeLeft {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    total: number;
}

function calculateTimeLeft(unlockDate: Date): TimeLeft {
    const now = new Date().getTime();
    const target = new Date(unlockDate).getTime();
    const difference = target - now;

    if (difference <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        total: difference,
    };
}

export function CountdownTimer({
    unlockDate,
    className = '',
    onUnlock,
}: CountdownTimerProps) {
    const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
        calculateTimeLeft(new Date(unlockDate))
    );
    const [mounted, setMounted] = useState(false);

    const handleUnlock = useCallback(() => {
        if (onUnlock) {
            onUnlock();
        }
    }, [onUnlock]);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const timer = setInterval(() => {
            const newTimeLeft = calculateTimeLeft(new Date(unlockDate));
            setTimeLeft(newTimeLeft);

            if (newTimeLeft.total <= 0) {
                clearInterval(timer);
                handleUnlock();
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [unlockDate, handleUnlock]);

    if (!mounted) {
        return null;
    }

    if (timeLeft.total <= 0) {
        return (
            <div className={`flex items-center gap-2 text-green-400 font-semibold ${className}`}>
                <span className="text-2xl">🎉</span>
                <span>Ready to Unlock!</span>
            </div>
        );
    }

    return (
        <div className={`grid grid-cols-4 gap-2 sm:gap-4 ${className}`}>
            <TimeUnit value={timeLeft.days} label="Days" />
            <TimeUnit value={timeLeft.hours} label="Hours" />
            <TimeUnit value={timeLeft.minutes} label="Min" />
            <TimeUnit value={timeLeft.seconds} label="Sec" />
        </div>
    );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
    return (
        <div className="flex flex-col items-center">
            <div className="relative">
                <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center bg-gradient-to-br from-purple-600/30 to-blue-600/30 rounded-lg border border-purple-500/30 backdrop-blur-sm">
                    <span className="text-xl sm:text-2xl font-bold text-white tabular-nums">
                        {value.toString().padStart(2, '0')}
                    </span>
                </div>
                <div className="absolute inset-0 rounded-lg bg-gradient-to-t from-purple-500/10 to-transparent pointer-events-none" />
            </div>
            <span className="text-xs text-gray-400 mt-1 uppercase tracking-wide">
                {label}
            </span>
        </div>
    );
}
