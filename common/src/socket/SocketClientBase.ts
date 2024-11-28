import { Path, PathKey, PathType } from '@sacredjs/common/types/utils';
import { Socket } from 'socket.io-client';
import { emit, openSocket } from './client';
import { IDisposable } from '@sacredjs/common/interfaces';

export abstract class SocketClientBase<TEvents extends object>
  implements IDisposable
{
  constructor(namespace: string) {
    this.namespace = namespace;
  }

  namespace: string;
  socket: Socket;

  async dispose() {
    this.socket?.disconnect();
  }

  protected async connect() {
    this.socket = openSocket(this.namespace);

    const promise = new Promise<void>((resolve) => {
      this.socket.on('connect', () => {
        resolve();
      });
    });

    this.socket.connect();

    return promise;
  }

  async emit<TEvent extends PathKey<TEvents>, TData = any>(
    event: TEvent,
    data?: TData,
  ): Promise<PathType<TEvents, TEvent>> {
    return emit(this.socket, event, data);
  }

  on<TEvent extends PathKey<TEvents>>(
    event: TEvent,
    callback: (data: PathType<TEvents, TEvent>) => void,
  ) {
    this.socket.on(event, callback as any);
  }

  off(event: Path<TEvents>) {
    this.socket.off(event);
  }
}
