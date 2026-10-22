/**
 * The app is served under this path, as one zone of the hub (~/dev/hub), which serves every app
 * on one origin. next.config.ts sets it; Link, router.push and redirect() add it by themselves,
 * but anything else that names a URL on this app (fetch, <a>, <img>, <form action>) goes through
 * withBase.
 */
export const BASE_PATH = "/ear";

export const withBase = (path: string) => `${BASE_PATH}${path}`;
