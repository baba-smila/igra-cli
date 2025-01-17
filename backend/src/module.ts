import { Module } from '@nestjs/common';
import { SketchSettingsGateway } from './gateways/SketchSettings.gateway.js';
import { SketchSettingsService } from './services/Sketch.service.js';
import { SketchPresetsService } from './services/SketchPresets.service.js';
import { pluginProviders } from './plugins.js';

@Module({
  imports: [],

  providers: [
    SketchSettingsService,
    SketchPresetsService,
    SketchSettingsGateway,
    ...pluginProviders,
  ],
})
export class AppModule {}
