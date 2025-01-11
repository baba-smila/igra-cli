import { SubscribeMessage } from '@nestjs/websockets';
import { Path } from '@igrajs/common/types/utils';

export function SocketSubscribe<T extends object>(
  event: Path<T>,
): MethodDecorator {
  return SubscribeMessage(event);
}
