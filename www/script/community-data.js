import { PROJECTS as legacyProjects } from "./project-data.js";
import { RICELANDS as legacyRicelands } from "./ricelands-data.js";
import { PROJECT_RECORDS, RICELANDS_RECORDS } from "./community-records.js";

function projectKey(url) {
  const path = new URL(url).pathname.replace(/\/+$/, "").split("/");
  path[1] = path[1].toLowerCase();
  path[2] = path[2].toLowerCase().replace(/\.git$/, "");
  return `https://github.com${path.join("/")}`;
}

const projectUpdates = new Map(
  PROJECT_RECORDS.map((record) => [projectKey(record.url), record]),
);
const newProjects = [...projectUpdates.values()]
  .filter((record) => record.active)
  .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
  .map((record) => record.url);
export const PROJECTS = [
  ...newProjects,
  ...legacyProjects.filter((url) => !projectUpdates.has(projectKey(url))),
];

const riceById = new Map(legacyRicelands.map((entry) => [entry.id, entry]));
for (const entry of RICELANDS_RECORDS) {
  if (entry.removed) {
    riceById.delete(entry.id);
  } else {
    riceById.set(entry.id, entry);
  }
}
export const RICELANDS = [...riceById.values()].sort((a, b) =>
  b.id.localeCompare(a.id, undefined, { numeric: true }),
);
