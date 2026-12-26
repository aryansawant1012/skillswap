const { spawn } = require('child_process');
const path = require('path');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';
const pythonCmd = isWindows ? 'python' : 'python3';

console.log(`
=================================================================
  * STARTING SKILLSWAP FULL-STACK PLATFORM
=================================================================
  * Client:        http://localhost:5173
  * Backend API:   http://localhost:5000 (Health: /api/health)
  * AI Service:    http://localhost:8000 (Swagger: /docs)
  * Database:      mongodb://127.0.0.1:27017/skillswap_db
=================================================================
`);

const children = [];

function startProcess(name, cmd, args, cwd, colorCode) {
  const reset = '\x1b[0m';
  const prefix = `${colorCode}[${name}]${reset}`;

  const proc = spawn(cmd, args, {
    cwd: path.resolve(__dirname, cwd),
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: isWindows,
  });

  proc.stdout.on('data', (data) => {
    const lines = data.toString().trimEnd().split('\n');
    for (const line of lines) {
      if (line.trim()) {
        console.log(`${prefix} ${line}`);
      }
    }
  });

  proc.stderr.on('data', (data) => {
    const lines = data.toString().trimEnd().split('\n');
    for (const line of lines) {
      if (line.trim()) {
        console.error(`${prefix} ${line}`);
      }
    }
  });

  proc.on('close', (code) => {
    console.log(`${prefix} Process exited with code ${code}`);
  });

  children.push(proc);
  return proc;
}

// 1. Start AI Microservice
startProcess(
  'AI-SERVICE',
  pythonCmd,
  ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000', '--reload'],
  'ai-service',
  '\x1b[36m' // Cyan
);

// 2. Start Express Backend
startProcess(
  'SERVER',
  npmCmd,
  ['run', 'dev'],
  'server',
  '\x1b[32m' // Green
);

// 3. Start React Frontend
startProcess(
  'CLIENT',
  npmCmd,
  ['run', 'dev'],
  'client',
  '\x1b[35m' // Magenta
);

// Graceful shutdown
function cleanup() {
  console.log('\n[SkillSwap] Shutting down all services gracefully...');
  for (const child of children) {
    if (child && !child.killed) {
      try {
        if (isWindows) {
          spawn('taskkill', ['/pid', child.pid, '/f', '/t']);
        } else {
          child.kill('SIGTERM');
        }
      } catch (e) {
        // process may have already exited
      }
    }
  }
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
