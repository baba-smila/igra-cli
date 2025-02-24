import { Module } from '@nestjs/common';
import { SketchGateway } from './gateways/Sketch.gateway.js';
import { SketchSettingsService } from './services/Sketch.service.js';
import { SketchPresetsService } from './services/SketchPresets.service.js';
import { pluginProviders } from './plugins.js';

@Module({
  imports: [],

  providers: [
    SketchSettingsService,
    SketchPresetsService,
    SketchGateway,
    ...pluginProviders,
  ],
})
export class AppModule {}
