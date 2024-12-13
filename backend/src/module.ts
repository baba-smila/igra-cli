import { Module, Provider } from '@nestjs/common';
import { SketchSettingsGateway } from 'gateways/SketchSettings.gateway';
import { SketchSettingsService } from './services/Sketch.service';
import { SketchPresetsService } from './services/SketchPresets.service';
import { pluginProviders } from './plugins';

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
