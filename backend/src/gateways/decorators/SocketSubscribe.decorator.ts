import { SubscribeMessage } from '@nestjs/websockets';
import { Path } from '@igrajs/base/types/utils.js';

export function SocketSubscribe<T extends object>(
  event: Path<T>,
): MethodDecorator {
  return SubscribeMessage(event);
}
