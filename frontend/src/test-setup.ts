class ResizeObserverMock {
    observe(): void { }
    unobserve(): void { }
    disconnect(): void { }
}

if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver =
        ResizeObserverMock as typeof ResizeObserver;
}

if (typeof window.matchMedia !== 'function') {
    window.matchMedia = (query: string): MediaQueryList => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: (): void => { },
        removeListener: (): void => { },
        addEventListener: (): void => { },
        removeEventListener: (): void => { },
        dispatchEvent: (): boolean => false
    });
}