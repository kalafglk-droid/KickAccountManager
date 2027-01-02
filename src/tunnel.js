'use strict';
// Built-in tunnel: the bundled usque program (MIT, github.com/Diniboy1123/usque) connects to
// Cloudflare WARP and offers it as a SOCKS5 proxy on this computer only. Nothing is installed.
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer().on('error', reject);
  server.listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); });
});

// True when the proxy can really open a connection to `host`, not merely when it is listening.
const reaches = (port, host) => new Promise(resolve => {
  const socket = net.connect(port, '127.0.0.1');
  let step = 0;
  const done = ok => { socket.destroy(); resolve(ok); };
  socket.setTimeout(6000, () => done(false));
  socket.on('error', () => done(false));
  socket.on('close', () => resolve(false));
  socket.on('connect', () => socket.write(Buffer.from([5, 1, 0])));
  socket.on('data', data => {
    if (step++ > 0) return done(data[1] === 0);
    const name = Buffer.from(host);
    socket.write(Buffer.concat([Buffer.from([5, 1, 0, 3, name.length]), name, Buffer.from([1, 187])]));
  });
});

function createTunnel({ command, args = [], env, config, onExit }) {
  let child = null;
  let port = 0;
  let starting = null;

  const register = () => new Promise((resolve, reject) => {
    // The output is not logged: it belongs to an account key.
    const p = spawn(command, [...args, 'register', '--accept-tos', '-c', config], { env, windowsHide: true, stdio: 'ignore' });
    const timer = setTimeout(() => p.kill(), 30000);
    p.on('error', reject);
    p.on('exit', code => { clearTimeout(timer); code === 0 && fs.existsSync(config) ? resolve() : reject(new Error('register')); });
  });

  function stop() {
    const old = child;
    child = null;
    port = 0;
    old?.kill();
  }

  async function run(extra) {
    const listen = await freePort();
    const p = spawn(command, [...args, 'socks', '-b', '127.0.0.1', '-p', String(listen), '-c', config, ...extra], { env, windowsHide: true, stdio: 'ignore' });
    child = p;
    p.on('error', () => {});
    p.on('exit', () => {
      if (child !== p) return;
      child = null;
      const was = port;
      port = 0;
      if (was) onExit?.();
    });
    for (let i = 0; i < 5 && child === p; i++) {
      await new Promise(r => setTimeout(r, 1000));
      if (await reaches(listen, 'kick.com')) { port = listen; return true; }
    }
    stop();
    return false;
  }

  // Resolves with the local port of a working tunnel.
  function ensure() {
    if (child && port) return Promise.resolve(port);
    return starting ||= (async () => {
      if (!fs.existsSync(command)) throw new Error('missing');
      if (!fs.existsSync(config)) await register();
      // QUIC first; some networks block it, so HTTP/2 over TCP is the second try.
      if (await run([]) || await run(['--http2'])) return port;
      throw new Error('unreachable');
    })().finally(() => { starting = null; });
  }

  return { ensure, stop };
}

module.exports = { createTunnel, reaches };
