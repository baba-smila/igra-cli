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
} from '@sacredjs/common/types';
import { SketchPresetsService } from '../services/SketchPresets.service';
import { SocketGatewayBase } from '@sacredjs/common/socket/server';
import { Inject } from '@nestjs/common';
import {
  SettingsNamespaces,
  SettingsEvents,
} from '@sacredjs/common/socket/contracts/SketchSettings.contracts';
import {
  SocketSubscribe,
  SocketData,
} from '@sacredjs/common/socket/server/decorators';
import { SketchSettingsService } from 'services/Sketch.service';

type SettingsGatewayData = {
  id: string;
  sketch: string;
  isSketch: boolean;
  isRemote: boolean;
};

// TODO: Finish up state saving
// TODO: Finish up actions
// TODO: Finish up presets
// TODO: Save state to file system
@WebSocketGateway({
  path: '/settings',
  cors: {
    origin: '*',
    allowCredentials: true,
  },
})
export class SketchSettingsGateway
  extends SocketGatewayBase<
    SettingsEvents,
    SettingsNamespaces,
    SettingsGatewayData
  >
  implements OnGatewayDisconnect
{
  constructor(
    @Inject(SketchSettingsService)
    private readonly _settingsService: SketchSettingsService,
    @Inject(SketchPresetsService)
    private readonly _presetsService: SketchPresetsService,
  ) {
    super('settings', SettingsNamespaces);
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
  @SocketSubscribe<SettingsEvents>('sketch')
  async sketch(
    @ConnectedSocket() socket: Socket,
    @SocketData() data: SettingsGatewayData,
    @MessageBody() sketch: Sketch,
  ) {
    const instance = Date.now();
    const id = `${sketch.name}-${instance}`;

    // Check for saved sketch
    // const originalSettings = await this._settingsService.load(
    //   sketch.name,
    //   true,
    // );
    // const originalChanged = !_.isEqual(originalSettings, sketch.settings);
    // const savedSettings = await this._settingsService.load(sketch.name);

    // // Merge saved sketch with received sketch if exists
    // if (savedSettings && !originalChanged)
    //   mergeWithArraysToOrigin(sketch.settings, savedSettings);
    // else {
    //   await this._settingsService.save(sketch.settings);
    //   await this._settingsService.save(sketch.settings, true);
    // }

    // Apply identifier and instance
    sketch = { ...sketch, id, instance };

    // Save sketch in registry
    this.sketches[id] = sketch;

    // Set socket data vars
    data.id = id;
    data.isSketch = true;
    data.sketch = sketch.name;

    // Join rooms
    this.sub('sketch').join(socket, id, sketch.name);

    // Notify all remotes
    this.emitSketches();

    return sketch;
  }

  @SocketSubscribe<SettingsEvents>('fps')
  fps(@SocketData() data: SettingsGatewayData, @MessageBody() time: number) {
    this.sub('remote').emit('fps', time, data.id);
  }
  //#endregion

  //#region Remote
  // Init remote and return all entries
  @SocketSubscribe<SettingsEvents>('remote')
  remote(
    @ConnectedSocket() socket: Socket,
    @SocketData() data: SettingsGatewayData,
    @MessageBody() id?: string,
  ) {
    data.isRemote = true;

    if (!id) {
      this.sub('remote').join(socket);
      return true;
    } else {
      const sketch = this.sketches[id];

      if (!sketch) throw new Error('Invalid ID');

      data.id = id;
      data.sketch = sketch.name;

      this.sub('remote').join(socket, id);

      return sketch;
    }
  }

  @SocketSubscribe<SettingsEvents>('sketches')
  getSketches() {
    return this.sketches;
  }

  // Update settings for a specific sketch
  @SocketSubscribe<SettingsEvents>('update')
  async update(@MessageBody() update: SketchSettingsUpdate) {
    const sketch = this.sketches[update.id];

    if (!sketch) return;

    sketch.settings = update.settings;
    sketch.nickname = update.settings.nickname;

    await this._settingsService.save(sketch.settings);

    // Notify sketches about the change
    this.subEmitAll('update', update, update.id);
  }

  @SocketSubscribe<SettingsEvents>('execute')
  execute(
    @SocketData() data: SettingsGatewayData,
    @MessageBody() action: string,
  ) {
    this.sub('sketch').emit('execute', action, data.id);
  }
  //#endregion
  //#endregion

  //#region Sketch/Remote
  //#region Presets
  @SocketSubscribe<SettingsEvents>('presets')
  async presetsList(@SocketData() data: SettingsGatewayData) {
    await this.loadPresets();

    return this.presets[data.sketch] || {};
  }

  @SocketSubscribe<SettingsEvents>('savePreset')
  async savePreset(
    @SocketData() data: SettingsGatewayData,
    @MessageBody() preset: SketchPreset,
  ) {
    await this._presetsService.save(preset);

    await this.loadPresets();

    this.subEmitAll('presets', this.presets[data.sketch], preset.sketch);

    return true;
  }

  @SocketSubscribe<SettingsEvents>('deletePreset')
  async deletePreset(
    @SocketData() data: SettingsGatewayData,
    @MessageBody() preset: SketchPreset,
  ) {
    await this._presetsService.delete(preset);

    await this.loadPresets();

    this.subEmitAll('presets', this.presets[data.sketch], preset.sketch);

    return true;
  }

  private async loadPresets() {
    this.presets = await this._presetsService.entries();
  }
  //#endregion
  //#endregion
}
