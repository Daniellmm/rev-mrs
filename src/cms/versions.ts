/**
 * Drafts that save themselves 0.3 s after the editor pauses, so Live Preview can follow along
 * and nothing typed is lost (live preview spec §3.1). The wait is the first step of every preview
 * update, so it is kept short. Audio messages don't use this: a new upload can't be saved before
 * its file is attached.
 */
export const autosaveDrafts = { autosave: { interval: 300 } } as const;
