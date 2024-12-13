import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets/decorators';
import { Path, PathType } from '@sacredjs/common/types/utils';
import { Server, Socket } from 'socket.io';

@WebSocketGateway()
export abstract class SocketGatewayBase<
  TEvents extends object,
  TNamespaces extends string = string,
  TData extends object = any,
> {
  constructor(
    protected namespace: string,
    protected subNamespaces?: TNamespaces[],
  ) {
    this.namespace = namespace;
    this.subNamespaces = subNamespaces;
  }

  @WebSocketServer()
  protected server: Server;

  room({ room, subNamespace }: { room?: string; subNamespace?: TNamespaces }) {
    return `${this.namespace}:${subNamespace}:${room}`;
  }

  emit<TEvent extends Path<TEvents>>(
    event: TEvent,
    data?: PathType<TEvents, TEvent>,
    ...rooms: string[]
  ) {
    rooms.forEach((room) => {
      this.server.to(this.room({ room })).emit(event, data);
    });
  }

  join(socket: Socket, ...rooms: string[]) {
    socket.join(rooms.map((room) => this.room({ room })));
  }

  leave(socket: Socket, ...rooms: string[]) {
    rooms.forEach((room) => socket.leave(this.room({ room })));
  }

  data(socket: Socket) {
    return socket.data as TData;
  }

  subEmitAll<TEvent extends Path<TEvents>>(
    event: TEvent,
    data?: PathType<TEvents, TEvent>,
    ...rooms: string[]
  ) {
    if (rooms.length === 0) {
      this.subNamespaces.forEach((subNamespace) => {
        this.server.to(this.room({ subNamespace })).emit(event, data);
      });
    } else {
      rooms.forEach((room) => {
        this.subNamespaces.forEach((subNamespace) => {
          this.server.to(this.room({ subNamespace, room })).emit(event, data);
        });
      });
    }
  }

  private _cache: { [key in TNamespaces]?: any } = {};
  sub(subNamespace: TNamespaces): {
    emit: <TEvent extends Path<TEvents>>(
      event: TEvent,
      data?: PathType<TEvents, TEvent>,
      ...rooms: string[]
    ) => void;
    join: (socket: Socket, ...rooms: string[]) => void;
    leave: (socket: Socket, ...rooms: string[]) => void;
  } {
    if (this._cache[subNamespace]) return this._cache[subNamespace];

    return (this._cache[subNamespace] = {
      emit: <TEvent extends Path<TEvents>>(
        event: TEvent,
        data?: PathType<TEvents, TEvent>,
        ...rooms: string[]
      ) => {
        if (rooms.length === 0) {
          this.server.to(this.room({ subNamespace })).emit(event, data);
        } else {
          rooms.forEach((room) => {
            this.server.to(this.room({ subNamespace, room })).emit(event, data);
          });
        }
      },
      join: (socket: Socket, ...rooms: string[]) => {
        if (rooms.length === 0) {
          socket.join(this.room({ subNamespace }));
        } else {
          socket.join(rooms.map((room) => this.room({ subNamespace, room })));
        }
      },
      leave: (socket: Socket, ...rooms: string[]) => {
        if (rooms.length === 0) {
          socket.leave(this.room({ subNamespace }));
        } else {
          rooms.forEach((room) =>
            socket.leave(this.room({ subNamespace, room })),
          );
        }
      },
    });
  }
}
