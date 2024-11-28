import { CONFIG } from '@sacredjs/common/config';
import { io, Socket } from 'socket.io-client';

export function openSocket(namespace: string) {
  const socket = io(CONFIG.server, {
    path: `/${namespace}`,
    forceNew: true,
    autoConnect: false,
  });

  socket.on('connect', () => {
    console.log('Socket connected:', namespace);
  });

  return socket;
}

export async function emit<TData = void>(
  socket: Socket,
  event: string,
  body?: any,
) {
  return new Promise<TData>((resolve) => {
    socket.emit(event, body, (data: any) => {
      resolve(data);
    });
  });
}
