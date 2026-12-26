import { existsSync, readFileSync } from 'node:fs';
import { generateCask } from './generate-homebrew-cask.mjs';
import { generateFormula } from './generate-homebrew-formula.mjs';

const packages = [
  { runner: 'macos-latest', type: 'cask', directory: 'Casks', generate: generateCask },
  { runner: 'ubuntu-24.04', type: 'formula', directory: 'Formula', generate: generateFormula },
];

export function changedPackages(latest, readPackage) {
  const jobs = [];
  for (const { generate, ...job } of packages) {
    const current = readPackage(`${job.directory}/midoku-bosatsu.rb`);
    try {
      if (generate(latest) === current) continue;
    } catch {
      // Let the platform job report the invalid release without blocking the other OS.
    }
    jobs.push(job);
  }
  return jobs;
}

if (import.meta.main) {
  const latest = JSON.parse(readFileSync(0, 'utf8'));
  const include = changedPackages(latest, path => existsSync(path) ? readFileSync(path, 'utf8') : undefined);
  if (include.length) console.log(`matrix=${JSON.stringify({ include })}`);
}
