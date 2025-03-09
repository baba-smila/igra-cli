import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  WebSocketGateway,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import {
  Sketch,
  Sketches,
  SketchSettingsUpdate,
  SketchPreset,
  AllSketchPresets,
} from '@core/types/sketch/index.js';
import { SketchPresetsService } from '../services/SketchPresets.service.js';
import { SocketGatewayBase } from './SocketGatewayBase.js';
import { Inject, Logger } from '@nestjs/common';
import {
  SketchNamespaces,
  SketchGatewayEvents,
} from '@core/internal/socket/contracts/Sketch.contract.js';
import { SocketSubscribe, SocketData } from './decorators/index.js';
import { SketchSettingsService } from '../services/Sketch.service.js';
import { defaults } from '@core/defaults.js';

type SketchGatewayData = {
  id: string;
  name: string;
  sketch: Sketch;
  isSketch: boolean;
  isRemote: boolean;
};

// TODO: Finish up actions
// TODO: Finish up presets
@WebSocketGateway({
  namespace: 'settings',
  cors: {
    origin: '*',
    allowCredentials: true,
  },
})
export class SketchGateway
  extends SocketGatewayBase<
    SketchGatewayEvents,
    SketchNamespaces,
    SketchGatewayData
  >
  implements OnGatewayDisconnect
{
  private readonly logger = new Logger(SketchGateway.name);

  constructor(
    @Inject(SketchSettingsService)
    private readonly _settingsService: SketchSettingsService,
    @Inject(SketchPresetsService)
    private readonly _presetsService: SketchPresetsService,
  ) {
    super('settings', SketchNamespaces);
  }

  sketches: Sketches = {};
  presets: AllSketchPresets = {};

  handleDisconnect(socket: Socket) {
    const data = this.data(socket);

    if (data.isSketch) {
      delete this.sketches[data.id];

      this.emitSketches();
    }
  }

  private emitSketches() {
    this.sub('remote').emit('sketches', this.sketches);
  }

  //#region Settings
  //#region Sketch
  // Init sketch with provided settings and return sketch
  @SocketSubscribe<SketchGatewayEvents>('sketch')
  async sketch(
    @ConnectedSocket() socket: Socket,
    @SocketData() data: SketchGatewayData,
    @MessageBody() sketch: Sketch,
  ) {
    if (!sketch) throw new Error('Must a sketch object');
    if (!sketch.id) throw new Error('Must define an ID for the sketch');
    if (!sketch.settings)
      throw new Error('Must provide settings for the sketch');
    if (!sketch.settings.name)
      throw new Error(
        'Must provide a name for the sketch - in the settings object',
      );

    // Save sketch in registry
    this.sketches[sketch.id] = data.sketch = sketch;

    // Set socket data vars
    data.id = sketch.id;
    data.name = sketch.settings.name;
    data.isSketch = true;

    // Join rooms
    this.sub('sketch').join(socket, sketch.id, sketch.settings.name);

    // Notify all remotes
    this.emitSketches();

    this.logger.log(
      `Sketch '${sketch.settings.name}' connected (id: ${sketch.id})`,
    );

    return sketch;
  }

  @SocketSubscribe<SketchGatewayEvents>('updateSketch')
  async updateSketch(
    @SocketData() data: SketchGatewayData,
    @MessageBody() sketch: Sketch,
  ) {
    this.sketches[sketch.id] = data.sketch = sketch;
  }

  @SocketSubscribe<SketchGatewayEvents>('fps')
  fps(@SocketData() data: SketchGatewayData, @MessageBody() time: number) {
    this.sub('remote').emit('fps', time, data.id);
  }
  //#endregion

  //#region Remote
  // Init remote and return all entries
  @SocketSubscribe<SketchGatewayEvents>('remote')
  remote(
    @ConnectedSocket() socket: Socket,
    @SocketData() data: SketchGatewayData,
    @MessageBody() sketchId?: string,
  ) {
    if (!sketchId) throw new Error('Must provide a sketch id');

    data.isRemote = true;

    if (!sketchId) {
      this.sub('remote').join(socket);
      return true;
    } else {
      const sketch = this.sketches[sketchId];

      if (!sketch) throw new Error('Invalid ID');

      data.id = sketchId;
      data.name = sketch.settings.name;

      this.sub('remote').join(socket, sketchId);

      return sketch;
    }
  }

  @SocketSubscribe<SketchGatewayEvents>('sketches')
  getSketches() {
    return this.sketches;
  }

  // Update settings for a specific sketch
  @SocketSubscribe<SketchGatewayEvents>('update')
  async update(@MessageBody() update: SketchSettingsUpdate) {
    const sketch = this.sketches[update.id];

    if (!sketch) return;

    sketch.settings = update.settings;

    await this._settingsService.save(sketch.settings);

    // Notify sketches about the change
    this.subEmitAll('update', update, update.id);
  }

  @SocketSubscribe<SketchGatewayEvents>('execute')
  execute(
    @SocketData() data: SketchGatewayData,
    @MessageBody() action: string,
  ) {
    this.sub('sketch').emit('execute', action, data.id);
  }
  //#endregion
  //#endregion

  //#region Sketch/Remote
  //#region Presets
  @SocketSubscribe<SketchGatewayEvents>('presets')
  async presetsList(@SocketData() data: SketchGatewayData) {
    await this.loadPresets();

    return this.presets[data.name] || {};
  }

  @SocketSubscribe<SketchGatewayEvents>('savePreset')
  async savePreset(
    @SocketData() data: SketchGatewayData,
    @MessageBody() preset: SketchPreset,
  ) {
    await this._presetsService.save(preset);

    await this.loadPresets();

    this.subEmitAll('presets', this.presets[data.name], preset.sketch);

    this.logger.log(
      `Preset '${preset.name}' for sketch '${preset.sketch}' saved`,
    );

    return true;
  }

  @SocketSubscribe<SketchGatewayEvents>('deletePreset')
  async deletePreset(
    @SocketData() data: SketchGatewayData,
    @MessageBody() preset: SketchPreset,
  ) {
    await this._presetsService.delete(preset);

    await this.loadPresets();

    this.subEmitAll('presets', this.presets[data.name], preset.sketch);

    this.logger.log(
      `Preset '${preset.name}' for sketch '${preset.sketch} deleted`,
    );

    return true;
  }

  private async loadPresets() {
    this.presets = await this._presetsService.entries();
  }
  //#endregion
  //#endregion
}
