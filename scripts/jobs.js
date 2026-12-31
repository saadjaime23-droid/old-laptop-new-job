import fs from 'node:fs';

/** Order on the page before a laptop is read. */
export const ORDER = ['everyday', 'web', 'windows', 'kids', 'photos', 'movies', 'files', 'home', 'ads', 'retro', 'tv', 'library', 'writing', 'wall'];

const dir = new URL('../jobs/', import.meta.url);
export const loadJobs = () =>
  fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => ({ file: f, ...JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8')) }))
    .sort((a, b) => (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99));

/** Steps that several jobs repeat, such as making the USB stick. */
export const loadShared = () => JSON.parse(fs.readFileSync(new URL('shared/steps.json', dir), 'utf8'));
