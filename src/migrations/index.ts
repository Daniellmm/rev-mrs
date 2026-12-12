import * as migration_20261212_120929_initial from './20261212_120929_initial';

export const migrations = [
  {
    up: migration_20261212_120929_initial.up,
    down: migration_20261212_120929_initial.down,
    name: '20261212_120929_initial'
  },
];
