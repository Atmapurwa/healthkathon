'use client'
import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from 'react';

interface FontContextType {
    fontDyslexic: boolean;
    setFontDyslexic: (value: boolean) => void;
}

const FontContext = createContext<FontContextType | undefined>(undefined);

const STORAGE_KEY = 'fontDyslexic';

function subscribe(onStoreChange: () => void) {
    window.addEventListener('storage', onStoreChange);
    return () => window.removeEventListener('storage', onStoreChange);
}

function getSnapshot() {
    return localStorage.getItem(STORAGE_KEY) === 'true';
}

function getServerSnapshot() {
    return false;
}

export function FontProvider({ children }: { children: React.ReactNode }) {
    const fontDyslexic = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    useEffect(() => {
        document.documentElement.classList.toggle('font-dyslexic', fontDyslexic);
    }, [fontDyslexic]);

    const setFontDyslexic = useCallback((value: boolean) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    }, []);

    return (
        <FontContext.Provider value={{ fontDyslexic, setFontDyslexic }}>
            {children}
        </FontContext.Provider>
    );
}

export function useFontSettings() {
    const context = useContext(FontContext);
    if (context === undefined) {
        throw new Error('useFontSettings must be used within a FontProvider');
    }
    return context;
}
