import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom does not implement matchMedia, which a few stores/hooks read at module load.
if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: (query: string): MediaQueryList => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
        }),
    })
}

// The persist middleware writes straight to the `localStorage` global, which is not always a
// working Storage in the test environment. Keep an in-memory implementation instead.
const storage = (() => {
    const store = new Map<string, string>()
    return {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, String(value)),
        removeItem: (key: string) => void store.delete(key),
        clear: () => store.clear(),
        key: (index: number) => Array.from(store.keys())[index] ?? null,
        get length() {
            return store.size
        },
    }
})()

for (const target of [globalThis, window]) {
    Object.defineProperty(target, 'localStorage', {
        writable: true,
        configurable: true,
        value: storage,
    })
}

afterEach(() => {
    cleanup()
})
