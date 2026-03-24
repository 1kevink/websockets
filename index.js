import { WebSocketServer } from 'ws';
import { networkInterfaces } from 'os';

const HOST = process.env.HOST ?? '0.0.0.0';
const PORT = process.env.PORT ? Number(process.env.PORT) : 8080;

const wss = new WebSocketServer({ host: HOST, port: PORT });

function getLocalAddress() {
  const nets = networkInterfaces();
  for (const iface of Object.values(nets)) {
    for (const entry of iface) {
      if (entry.family === 'IPv4' && !entry.internal) {
        return entry.address;
      }
    }
  }
  return '127.0.0.1';
}

wss.on('listening', () => {
  const addr = getLocalAddress();
  console.log(`WebSocket server is running`);
  console.log(`  Local:   ws://127.0.0.1:${PORT}`);
  console.log(`  Network: ws://${addr}:${PORT}`);
});

wss.on('connection', (ws, req) => {
  const clientAddr = req.socket.remoteAddress;
  console.log(`[+] Client connected: ${clientAddr}`);

  ws.on('message', (data) => {
    console.log(`[<] Received from ${clientAddr}: ${data}`);
    ws.send(`Echo: ${data}`);
  });

  ws.on('close', () => {
    console.log(`[-] Client disconnected: ${clientAddr}`);
  });

  ws.on('error', (err) => {
    console.error(`[!] Error from ${clientAddr}:`, err.message);
  });
});

wss.on('error', (err) => {
  console.error('Server error:', err.message);
  process.exit(1);
});
