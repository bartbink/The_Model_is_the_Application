import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename } from 'node:path';

const [, , ontologyPath, configPath, outputPath = 'ontology.html'] = process.argv;

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!ontologyPath || !configPath) {
  fail([
    'Usage:',
    '  npm run docs:respecter -- <ontology.ttl> <respecter.config.yaml> [output.html]',
    '',
    'Respecter must be installed separately:',
    '  pip install git+https://github.com/sdsc-ordes/respecter',
  ].join('\n'));
}

if (!existsSync(ontologyPath)) {
  fail(`Ontology file not found: ${ontologyPath}`);
}

if (!existsSync(configPath)) {
  fail(`Respecter config file not found: ${configPath}`);
}

const result = spawnSync(
  'respecter',
  ['run', '-c', configPath, '-o', outputPath, ontologyPath],
  { stdio: 'inherit' },
);

if (result.error) {
  fail([
    `Could not run Respecter: ${result.error.message}`,
    '',
    'Install it first:',
    '  pip install git+https://github.com/sdsc-ordes/respecter',
  ].join('\n'));
}

if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log(`Generated ${basename(outputPath)} with Respecter.`);
