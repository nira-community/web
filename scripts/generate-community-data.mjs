import {readdir, readFile, writeFile} from 'node:fs/promises';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'www');

async function readRecords(directory) {
  const path = join(root, 'data', directory);
  let names;
  try {
    names = await readdir(path);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
  const records = [];
  for (const name of names.filter((name) => name.endsWith('.json')).sort()) {
    records.push(JSON.parse(await readFile(join(path, name), 'utf8')));
  }
  return records;
}

const projects = await readRecords('projects');
const ricelands = await readRecords('ricelands');
const output = ['// Generated from the independent submission files.',
  `export const PROJECT_RECORDS = ${JSON.stringify(projects, null, 2)};`,
  `export const RICELANDS_RECORDS = ${JSON.stringify(ricelands, null, 2)};`,
  '',
].join('\n');
await writeFile(join(root, 'script', 'community-records.js'), output, 'utf8');
console.log(`Generated ${projects.length} project and ${ricelands.length} Ricelands records.`);
