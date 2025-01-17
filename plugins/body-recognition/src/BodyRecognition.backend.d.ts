import { OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { BodyRecognition } from './BodyRecognition.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
export default class BodyRecognitionGateway implements OnGatewayDisconnect {
    server: Server;
    bodyRecognition: BodyRecognition;
    handleDisconnect(): void;
    init(socket: Socket, options: BodyRecognitionOptions): Promise<void>;
}
//# sourceMappingURL=BodyRecognition.backend.d.ts.map