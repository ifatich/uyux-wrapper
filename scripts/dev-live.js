import { spawn } from 'node:child_process'

const command = process.platform === 'win32' ? 'vercel.cmd' : 'vercel'
const server = spawn(command, ['dev', '--listen', '127.0.0.1:4174'], {
  stdio: 'inherit',
  env: process.env
})

server.on('error', error => {
  process.stderr.write(`Could not start Vercel Dev: ${error.message}\n`)
  process.exitCode = 1
})

server.on('exit', (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal))
}
