import { SubscribeMessage } from '@nestjs/websockets';
import { Path } from '@sacredjs/common/types/utils';

export function SocketSubscribe<T extends object>(
  event: Path<T>,
): MethodDecorator {
  return SubscribeMessage(event);
}
