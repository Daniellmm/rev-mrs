import * as migration_20261212_120929_initial from './20261212_120929_initial';
import * as migration_20261212_142748_live_preview_autosave from './20261212_142748_live_preview_autosave';
import * as migration_20261216_102512_events_pages from './20261216_102512_events_pages';
import * as migration_20261216_112323_events_list from './20261216_112323_events_list';

export const migrations = [
  {
    up: migration_20261212_120929_initial.up,
    down: migration_20261212_120929_initial.down,
    name: '20261212_120929_initial',
  },
  {
    up: migration_20261212_142748_live_preview_autosave.up,
    down: migration_20261212_142748_live_preview_autosave.down,
    name: '20261212_142748_live_preview_autosave',
  },
  {
    up: migration_20261216_102512_events_pages.up,
    down: migration_20261216_102512_events_pages.down,
    name: '20261216_102512_events_pages',
  },
  {
    up: migration_20261216_112323_events_list.up,
    down: migration_20261216_112323_events_list.down,
    name: '20261216_112323_events_list'
  },
];
