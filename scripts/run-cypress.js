const { spawn } = require('node:child_process');
const path = require('node:path');
const { createFixtureServer } = require('../cypress/fixture-server');

const host = '127.0.0.1';
const port = 4173;

async function main() {
  const server = createFixtureServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });

  try {
    const cypressCli = path.resolve(__dirname, '..', 'node_modules', 'cypress', 'bin', 'cypress');
    const child = spawn(process.execPath, [cypressCli, 'run'], { stdio: 'inherit' });
    const exitCode = await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', (code, signal) => resolve(code === null ? (signal ? 1 : 0) : code));
    });
    process.exitCode = exitCode;
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
