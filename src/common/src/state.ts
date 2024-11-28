export const isWebpack = typeof process != 'undefined' && !!process.env.WEBPACK;
export const isBrowser = typeof window !== 'undefined';
export const isNode = !isBrowser;
export const isServer = isNode && !isWebpack;
