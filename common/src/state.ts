export const isBuilder = typeof process != 'undefined' && !!process.env.__BUILD;
export const isBrowser = typeof window !== 'undefined';
export const isNode = !isBrowser;
export const isServer = isNode && !isBuilder;
