const { existsSync } = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const bffRoot = path.join(projectRoot, 'aqua-bff');
const lockFile = path.join(bffRoot, 'package-lock.json');
const nodeModulesDir = path.join(bffRoot, 'node_modules');
const requiredModules = ['uuid', 'supertest', 'pino', 'pino-http'];

const lockFileMissing = !existsSync(lockFile);
const missingModules =
  !existsSync(nodeModulesDir) ||
  requiredModules.some((mod) => !existsSync(path.join(nodeModulesDir, mod)));

if (lockFileMissing || !existsSync(bffRoot) || !missingModules) {
  // Either the BFF isn't present in this workspace, or its dependencies are already installed.
  process.exit(0);
}

console.log('Installing aqua-bff dependencies for shared Vitest suites...');
const result = spawnSync('npm', ['ci'], {
  cwd: bffRoot,
  stdio: 'inherit',
  env: process.env,
});

if (result.status !== 0) {
  console.error('Failed to install aqua-bff dependencies required for Vitest.');
  process.exit(result.status ?? 1);
}
