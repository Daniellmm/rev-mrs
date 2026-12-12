/**
 * Drafts that save themselves about 0.8 s after the editor pauses, so Live Preview can follow
 * along and nothing typed is lost (live preview spec §3.1). Audio messages don't use this: a new
 * upload can't be saved before its file is attached.
 */
export const autosaveDrafts = { autosave: { interval: 800 } } as const;
