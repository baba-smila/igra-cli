import { WsParamtype } from '@nestjs/websockets/enums/ws-paramtype.enum.js';
import { createWsParamDecorator } from '@nestjs/websockets/utils/param.utils.js';

/**
 * @publicApi
 */
export function SocketData<TData extends object>(): ParameterDecorator {
  return createWsParamDecorator(WsParamtype.SOCKET)({
    transform: (socket) => socket.data as TData,
  });
}
