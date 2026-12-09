import process from 'node:process';
import { chmodSync, lstatSync, readFileSync, unlinkSync } from 'node:fs';
import { createServer as listen, createConnection } from 'node:net';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { OfficeRnDClient, createServer } from '@officernd/mcp';
import { clientConfig } from './config.mjs';

process.umask(0o077);
const config = clientConfig(
  readFileSync('/run/secrets/officernd.env', 'utf8'),
  readFileSync('/run/secrets/scopes.env', 'utf8'),
);
const client = new OfficeRnDClient(config);
const path = '/ipc/mcp.sock';
const previous = lstatSync(path, { throwIfNoEntry: false });
if (previous) {
  if (!previous.isSocket()) throw Error('Refusing to replace a non-socket at the MCP socket path');
  await new Promise((resolve, reject) => {
    const probe = createConnection(path);
    probe.once('connect', () => {
      probe.destroy();
      reject(Error('MCP socket is already serving'));
    });
    probe.once('error', (err) => (err.code === 'ECONNREFUSED' ? resolve() : reject(err)));
  });
  unlinkSync(path);
}
const listener = listen((socket) => {
  const session = createServer(client);
  socket.on('error', () => socket.destroy());
  socket.once('close', () => void session.close().catch(() => {}));
  session.connect(new StdioServerTransport(socket, socket)).catch(() => socket.destroy());
});
listener.listen(path, () => {
  chmodSync(path, 0o600);
  process.stderr.write('OfficeRnD MCP ready on private socket\n');
});
