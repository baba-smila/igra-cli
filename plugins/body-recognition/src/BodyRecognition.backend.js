var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var _a;
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer, } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { createBodyRecognition } from './BodyRecognition.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
import { merge } from '@igrajs/base/merge.js';
const SERVER_OPTIONS = {
    useServer: false,
};
let BodyRecognitionGateway = class BodyRecognitionGateway {
    server;
    bodyRecognition;
    handleDisconnect() {
        if (this.bodyRecognition)
            this.bodyRecognition.dispose();
    }
    async init(socket, options) {
        this.bodyRecognition = await createBodyRecognition(merge(options, SERVER_OPTIONS));
        this.bodyRecognition.onDataUpdated.subscribe(() => {
            this.server.to('body').emit('update', this.bodyRecognition.data);
        });
        socket.join('body');
    }
};
__decorate([
    WebSocketServer(),
    __metadata("design:type", Server)
], BodyRecognitionGateway.prototype, "server", void 0);
__decorate([
    SubscribeMessage('init'),
    __param(0, ConnectedSocket()),
    __param(1, MessageBody()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Socket, typeof (_a = typeof BodyRecognitionOptions !== "undefined" && BodyRecognitionOptions) === "function" ? _a : Object]),
    __metadata("design:returntype", Promise)
], BodyRecognitionGateway.prototype, "init", null);
BodyRecognitionGateway = __decorate([
    WebSocketGateway({
        path: '/body',
        cors: {
            origin: '*',
            allowCredentials: true,
        },
    })
], BodyRecognitionGateway);
export default BodyRecognitionGateway;
//# sourceMappingURL=BodyRecognition.backend.js.map