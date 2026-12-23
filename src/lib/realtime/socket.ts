import { io, type Socket } from 'socket.io-client';
import { API_URL } from '@/lib/api/config';
import { getAccessToken, refreshAccessToken } from '@/lib/auth/session';
import { setLive } from './connection';

const NAMESPACE = '/v1/realtime';
const RETRY_MS = 5_000;
const closed = new WeakSet<Socket>();

/**
 * One socket per till. The API checks the access token on connect and drops the socket
 * when it is stale, so a server-side disconnect refreshes the token and tries again.
 */
export function openSocket(): Socket {
  const socket = io(`${API_URL}${NAMESPACE}`, {
    transports: ['websocket'],
    auth: (send) => {
      void getAccessToken()
        .catch(() => null)
        .then((token) => send({ token }));
    },
  });
  socket.on('ready', () => setLive(true));
  socket.on('disconnect', (reason) => {
    setLive(false);
    if (reason === 'io server disconnect') reconnectLater(socket);
  });
  return socket;
}

export function closeSocket(socket: Socket): void {
  closed.add(socket);
  socket.removeAllListeners();
  socket.disconnect();
  setLive(false);
}

function reconnectLater(socket: Socket): void {
  setTimeout(() => {
    if (!socket.active && !closed.has(socket))
      void refreshAccessToken()
        .catch(() => null)
        .then(() => socket.connect());
  }, RETRY_MS);
}
