'use client';

import { SessionProvider } from 'next-auth/react';
import { Toaster } from '@/components/ui/sonner';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            {children}
            <Toaster
                position="bottom-right"
                toastOptions={{
                    style: {
                        background: 'rgb(17 24 39)',
                        color: 'white',
                        border: '1px solid rgb(55 65 81)',
                    },
                }}
            />
        </SessionProvider>
    );
}
