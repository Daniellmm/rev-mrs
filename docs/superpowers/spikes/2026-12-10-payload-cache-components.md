# Spike: Payload admin with `cacheComponents` (Task 2 gate)

Date: 2026-12-10. Spec §10.1. Branch `spike/payload-cache-components` (throwaway; only this report is kept).

## Result

**The production build passes every item.** In `next dev`, opening a document from a list hits #19954 ("Maximum update depth exceeded"). Every other dev item passes.

That is the spec's "fails in dev only" case. Backporting v4's guard with `patch-package` fixes dev: 8 of 8 opens were clean, against about half before. The patch was then checked again in a production build. Work goes on to Task 3.

## Versions tested

| Package | Version |
| --- | --- |
| next | 16.5.0 (`cacheComponents: true`, `partialPrefetching: true`) |
| react, react-dom | 19.3.1 |
| payload, @payloadcms/next, @payloadcms/ui, @payloadcms/db-postgres | 3.95.0 |
| typescript | 6.0.3 |
| sharp | 0.35.6 |
| graphql | 16.15.0 |
| patch-package | 8.0.1 |
| Node | 24.24.0 |
| Postgres | 18.7 (Docker, port 5433) |

## What the spike contained

- **Config.** A minimal `payload.config.ts` with:
  - `users` (auth);
  - `images` (upload, public read, `focalPoint`);
  - `spike-items` (title, image upload, drafts, `admin.preview`);
  - a `spike-global` (heading, item relationship, drafts, preview).

  Each has an `afterChange` hook that calls `revalidateTag("spike-global", { expire: 0 })`.
- **`(site)/spike/page.tsx`.** A `"use cache"` getter with `cacheLife("max")` and `cacheTag("spike-global")`. It reads `draftMode()` inside the cache scope and renders the heading, the item's title and its image through `next/image`.
- **`(site)/next/preview/route.ts`.** Checks `payload.auth({ headers })`, then checks that `new URL(path, request.url)` has the request's origin. It then enables Draft Mode and redirects.
- **`next.config.ts`.** Wrapped with `withPayload(nextConfig, { devBundleServerPackages: false })`. No `images.localPatterns` was needed, because local images are all allowed when the option is unset.
- **`tsconfig.json`.** Gets the `@payload-config` path. `payload generate:importmap` and `payload generate:types` both ran.

## Checklist

"Dev" is the first `next dev` run, without the patch. "Dev + patch" is the re-run of Step 5 with the patch. "Prod" is `next build && next start` without the patch. Items 2 and 6 were checked again in a production build with the patch.

| # | Item | Dev | Dev + patch | Prod |
| --- | --- | --- | --- | --- |
| 1 | Create first user, log out, log in | Pass | Pass | Pass |
| 2 | Open a document from the list | **Fail** (#19954) | Pass, 8/8 | Pass, 5/5 (patched build: 3/3) |
| 3 | Edit `spike-global` and save | Pass | Pass | Pass |
| 4 | Upload an image | Pass | Pass | Pass |
| 5 | Pick a relationship (item for the global, image for an item) | Pass | Pass | Pass |
| 6 | Browser back, document → list and list → dashboard | Pass for list → dashboard and for back to a document. Document → list could not be reached because of item 2. | Pass | Pass, all client-side with no reloads |
| 7 | Save draft → Preview shows the draft; logged-out still sees published; Publish → logged-out refresh shows it | Pass | Pass | Pass |
| 8 | Uploaded image renders on `/spike` through `/_next/image` | Pass (200, `image/jpeg`) | Pass | Pass |
| 9 | `Range: bytes=0-1` on the image's file URL | `206` | `206` | `206`; an out-of-range request gives `416` |

### Details

- **Item 2, unpatched dev.** Clicking a row in the `spike-items` list sometimes stuck at the Next dev badge's "Rendering…" with the URL unchanged. Other times it fell back to a full page reload. The browser console showed this, repeated:

  > Maximum update depth exceeded. This can happen when a component calls setState inside useEffect, but useEffect either doesn't have a dependency array, or one of the dependencies changes on every render.

  A full page load of the document URL always worked.
- **Items 2 and 6, prod.** dashboard → list → document → back → back ran entirely as client navigations: the page's navigation entry stayed the login page. No console errors. Note that under Cache Components the page you left stays mounted but hidden (React `<Activity>`), so checks must look at what is visible.
- **Item 7, prod.**
  - After "Save draft", a logged-out `curl` of `/spike` still showed the published heading.
  - In the editor's browser, `/next/preview?path=%2Fspike` redirected to `/spike` in draft mode with the draft heading and the draft relationship.
  - After that draft render, a logged-out `curl` still showed the published heading, so the draft did not leak into the cache.
  - After Publish, a logged-out `curl` showed the new heading. The page had been prerendered at build time with older content, so the `afterChange` → `revalidateTag` path works in production.
  - `/next/preview` without a session returns `403`.
- **Item 8.** Payload's `url` for an upload is `/api/images/file/<name>` with no query string, so `next/image` needs no `localPatterns` entry for it. The admin's own thumbnails add `?<updatedAt>`, but they don't go through `next/image`.

## The patch (#19954)

**Cause.** As the issue describes and 3.95.0 confirms, `CloseModalOnRouteChange` calls `closeAllModals()` every time its effect runs. Under Cache Components, React re-runs that effect without a route change. Each call creates new modal state, which re-renders the consumers, and so on.

**Fix.** v4 (checked in `@payloadcms/ui@4.0.0-beta.13`) closes modals only when the pathname really changed and a modal is open. The patch ports that guard to 3.95.0, keeping 3.x's `usePathname` import from `next/navigation.js`.

**Files.** It changes two files in `@payloadcms/ui@3.95.0`:
- `dist/elements/CloseModalOnRouteChange/index.js`, the standalone module;
- `dist/exports/client/index.js`, the bundle the admin actually loads, where the component is minified as `eN`.

### The patch file

`patches/@payloadcms+ui+3.95.0.patch` is 264 KB, because the second hunk replaces one 122 KB minified line. The readable hunk, verbatim:

```diff
diff --git a/node_modules/@payloadcms/ui/dist/elements/CloseModalOnRouteChange/index.js b/node_modules/@payloadcms/ui/dist/elements/CloseModalOnRouteChange/index.js
index 494b3c3..5acc4b8 100644
--- a/node_modules/@payloadcms/ui/dist/elements/CloseModalOnRouteChange/index.js
+++ b/node_modules/@payloadcms/ui/dist/elements/CloseModalOnRouteChange/index.js
@@ -6,46 +6,54 @@ import { usePathname } from 'next/navigation.js';
 import { useEffect, useRef } from 'react';
 import { useEffectEvent } from '../../hooks/useEffectEvent.js';
 export function CloseModalOnRouteChange() {
-  const $ = _c(6);
+  const $ = _c(8);
   const {
-    closeAllModals
+    closeAllModals,
+    modalState
   } = useModal();
   const pathname = usePathname();
   let t0;
-  if ($[0] !== closeAllModals) {
+  if ($[0] !== closeAllModals || $[1] !== modalState) {
     t0 = () => {
-      closeAllModals();
+      if (Object.values(modalState).some(_temp)) {
+        closeAllModals();
+      }
     };
     $[0] = closeAllModals;
-    $[1] = t0;
+    $[1] = modalState;
+    $[2] = t0;
   } else {
-    t0 = $[1];
+    t0 = $[2];
   }
-  const closeAllModalsEffectEvent = useEffectEvent(t0);
-  const initialRenderRef = useRef(true);
+  const closeOpenModals = useEffectEvent(t0);
+  const previousPathnameRef = useRef(pathname);
   let t1;
-  if ($[2] !== closeAllModalsEffectEvent) {
+  if ($[3] !== closeOpenModals || $[4] !== pathname) {
     t1 = () => {
-      if (initialRenderRef.current) {
-        initialRenderRef.current = false;
+      if (previousPathnameRef.current === pathname) {
         return;
       }
-      closeAllModalsEffectEvent();
+      previousPathnameRef.current = pathname;
+      closeOpenModals();
     };
-    $[2] = closeAllModalsEffectEvent;
-    $[3] = t1;
+    $[3] = closeOpenModals;
+    $[4] = pathname;
+    $[5] = t1;
   } else {
-    t1 = $[3];
+    t1 = $[5];
   }
   let t2;
-  if ($[4] !== pathname) {
+  if ($[6] !== pathname) {
     t2 = [pathname];
-    $[4] = pathname;
-    $[5] = t2;
+    $[6] = pathname;
+    $[7] = t2;
   } else {
-    t2 = $[5];
+    t2 = $[7];
   }
   useEffect(t1, t2);
   return null;
 }
+function _temp(modal) {
+  return modal.isOpen;
+}
 //# sourceMappingURL=index.js.map
\ No newline at end of file
```

The bundle hunk is the same change. In `dist/exports/client/index.js`, this text, which occurs exactly once:

```js
function eN(){let t=noe(6),{closeAllModals:e}=se(),o=soe(),r;t[0]!==e?(r=()=>{e()},t[0]=e,t[1]=r):r=t[1];let n=rt(r),s=aoe(!0),i;t[2]!==n?(i=()=>{if(s.current){s.current=!1;return}n()},t[2]=n,t[3]=i):i=t[3];let l;return t[4]!==o?(l=[o],t[4]=o,t[5]=l):l=t[5],ioe(i,l),null}
```

becomes:

```js
function eN(){let t=noe(8),{closeAllModals:e,modalState:m}=se(),o=soe(),r;t[0]!==e||t[1]!==m?(r=()=>{Object.values(m).some(x=>x.isOpen)&&e()},t[0]=e,t[1]=m,t[2]=r):r=t[2];let n=rt(r),s=aoe(o),i;t[3]!==n||t[4]!==o?(i=()=>{if(s.current===o)return;s.current=o,n()},t[3]=n,t[4]=o,t[5]=i):i=t[5];let l;return t[6]!==o?(l=[o],t[6]=o,t[7]=l):l=t[7],ioe(i,l),null}
```

`se()` is `useModal`, and its context value includes `modalState`. `soe` is `usePathname`, `rt` is `useEffectEvent`, and `aoe` is `useRef`.

### How Task 4 re-applies it

1. Install `patch-package@8.0.1` with `-E -D`.
2. Make both replacements above. Fail if either text doesn't occur exactly once.
3. Run `npx patch-package @payloadcms/ui`.
4. Add `"postinstall": "patch-package"`.

The patch was proven against clean files with `npx patch-package --reverse`, which restores the original text, followed by `npx patch-package`, which reports `@payloadcms/ui@3.95.0 ✔`.

### Checks with the patch

- **Dev.** 8 of 8 list → document → back opens were clean, with no "Maximum update depth" and no reloads. One further open timed out in my 30-second window because the dev server took 19.6 s on that request; it logged no error, and a retry with a longer wait passed.
- **The guard keeps the component's purpose.** Opening the image's edit drawer on a document, then pressing back, closes the drawer (1 open modal before, 0 after). This held in dev and in the patched production build.
- **Remove the patch** when a 3.x release contains the backport (#19954 is open; a community backport was offered on 2026-11-26), or when the site moves to v4.

## Other findings

1. **Payload's CLI needs `"type": "module"` in `package.json`.** Without it, `payload generate:importmap` fails while loading the config through tsx's CommonJS path:

   ```
   TypeError: TypeError: Illegal constructor
       at new CacheStorage (node_modules/undici/lib/web/cache/cachestorage.js:17:14)
       at Object.<anonymous> (node_modules/undici/index.js:177:25)
       ...
       at Object.<anonymous> (node_modules/payload/dist/uploads/safeFetch.js:61:30)
   ```

   Payload's blank template sets `"type": "module"`. With it, the CLI works, and the repo has no CommonJS files that it breaks. Typecheck and build pass. Task 4 must add it.
2. **Logged errors about `new Date()` while prerendering.** Both `next dev` and `next start` log this for admin requests (13 to 36 times a session):

   > Error: Route "/admin/[[...segments]]": Next.js encountered the unstable value `new Date()` while prerendering.

   The stack runs through Payload's `authenticate`. In dev it also appears in the browser console. Once per dev session it appeared as `crypto.getRandomValues()` instead of `new Date()`. No admin action was affected: every item passed with these in the log. The production build itself logs nothing. They will show in the VPS logs as noise. They are worth reporting upstream with the Next.js version, and they are not a gate failure.
3. **#19268 (relationship table blanks the admin) was not exercised.** It needs a `join` field whose table has an async server cell, and the spec has no join fields. If a join field is added later, check for it, or apply PR #19272, which wraps the four state setters in `startTransition`.
4. **Dev is slow on this machine.** The first compile of `/admin` took over a minute, and later requests took 1–65 s. Browser tests in dev need generous timeouts. Production requests took well under a second.
5. **Colima port forwarding.** After Postgres's first-run restart, Colima didn't forward `127.0.0.1:5433`; its log says "failed to set up forwarding tcp port 5433". Re-running Colima's own forward fixed it: `ssh -O forward -L 127.0.0.1:5433:127.0.0.1:5433` on its control socket `~/.colima/_lima/colima/ssh.sock`. `colima restart` should also work. This is a local Docker issue, not a project one.
