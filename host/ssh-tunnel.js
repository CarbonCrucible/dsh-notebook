import { spawn } from 'node:child_process';
import net from 'node:net';

/**
 * Errors from managing the short-lived OpenSSH port-forward process. The codes are safe to
 * persist in lastSyncError and display in the client; stderr may contain hostnames/usernames
 * and is deliberately never logged or returned.
 */
export class TunnelFailure extends Error {
  constructor(code) {
    super(code);
    this.name = 'TunnelFailure';
    this.code = code;
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function probeLoopbackPort(port, timeoutMs = 350) {
  return new Promise(resolve => {
    const socket = net.createConnection({ host: '127.0.0.1', port });
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(timeoutMs, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
}

function classifySshFailure(stderr) {
  const text = stderr.toLowerCase();
  if (/permission denied|no supported authentication methods|authentication failed/.test(text)) return 'ssh_auth_failed';
  if (/host key verification failed|remote host identification has changed/.test(text)) return 'ssh_host_key_failed';
  if (/could not resolve hostname|name or service not known|nodename nor servname|temporary failure in name resolution/.test(text)) return 'ssh_host_unresolved';
  if (/address already in use|cannot listen to port|could not request local forwarding|forwarding failed/.test(text)) return 'tunnel_port_in_use';
  if (/connection timed out|operation timed out|timed out, current time/.test(text)) return 'tunnel_timeout';
  if (/connection refused/.test(text)) return 'tunnel_connection_refused';
  return 'tunnel_start_failed';
}

export function buildSshTunnelArgs({ target, sshPort = 22, identityFile = '', localPort, remotePort = 18080, connectTimeout = 8 }) {
  const args = [
    '-N', '-T',
    '-p', String(sshPort),
    '-o', 'BatchMode=yes',
    '-o', 'ExitOnForwardFailure=yes',
    '-o', `ConnectTimeout=${connectTimeout}`,
    '-o', 'ServerAliveInterval=15',
    '-o', 'ServerAliveCountMax=2',
    '-L', `127.0.0.1:${localPort}:127.0.0.1:${remotePort}`,
  ];
  if (identityFile) args.push('-i', identityFile);
  args.push(target);
  return args;
}

/**
 * Open a one-shot local port forward. It never asks for a password (BatchMode), uses no shell,
 * and resolves only after the local port is actually accepting connections. The caller must
 * always invoke close(); the process is also bounded by readyTimeoutMs.
 */
export async function openSshTunnel({
  target, sshPort = 22, identityFile = '', localPort, remotePort = 18080,
  readyTimeoutMs = 15_000, spawnImpl = spawn, probeImpl = probeLoopbackPort,
  connectTimeout = 8,
}) {
  if (await probeImpl(localPort)) throw new TunnelFailure('tunnel_port_in_use');
  const args = buildSshTunnelArgs({ target, sshPort, identityFile, localPort, remotePort, connectTimeout });
  let child;
  try {
    child = spawnImpl('ssh', args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true, shell: false });
  } catch (error) {
    throw new TunnelFailure(error?.code === 'ENOENT' ? 'ssh_not_found' : 'tunnel_start_failed');
  }
  let stderr = '';
  let exited = false;
  let spawnError = null;
  const exitPromise = new Promise(resolve => {
    const done = () => {
      exited = true;
      resolve();
    };
    child.once('exit', done);
    child.once('close', done);
    child.once('error', error => {
      spawnError = error;
      done();
    });
  });
  if (child.stderr) {
    child.stderr.setEncoding?.('utf8');
    child.stderr.on('data', chunk => {
      stderr = (stderr + String(chunk)).slice(-8192);
    });
  }
  const failureCode = () => {
    if (spawnError?.code === 'ENOENT') return 'ssh_not_found';
    if (spawnError) return 'tunnel_start_failed';
    return classifySshFailure(stderr);
  };
  const ready = await new Promise(resolve => {
    let settled = false;
    let timer = null;
    const deadline = Date.now() + readyTimeoutMs;
    const finish = value => {
      if (settled) return;
      settled = true;
      if (timer !== null) clearTimeout(timer);
      resolve(value);
    };
    child.once('error', () => finish(false));
    child.once('exit', () => finish(false));
    const poll = async () => {
      if (settled) return;
      if (exited || child.exitCode !== null) {
        finish(false);
        return;
      }
      if (await probeImpl(localPort)) {
        if (!exited && child.exitCode === null) finish(true);
        return;
      }
      if (Date.now() >= deadline) {
        finish(false);
        return;
      }
      timer = setTimeout(poll, 75);
    };
    timer = setTimeout(poll, 75);
  });

  let closing = null;
  const close = () => {
    if (closing !== null) return closing;
    closing = (async () => {
      if (exited || child.exitCode !== null) return;
      try { child.kill(); } catch { /* process already left */ }
      const stopped = await Promise.race([exitPromise.then(() => true), delay(1500).then(() => false)]);
      if (!stopped && !exited && child.exitCode === null) {
        try { child.kill('SIGKILL'); } catch { /* process already left */ }
        await Promise.race([exitPromise, delay(500)]);
      }
    })();
    return closing;
  };

  if (!ready) {
    const code = exited ? failureCode() : 'tunnel_timeout';
    await close().catch(() => {});
    throw new TunnelFailure(code);
  }
  return { close, pid: child.pid ?? null };
}
