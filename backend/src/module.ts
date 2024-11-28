import { Module } from '@nestjs/common';
import { BodyRecognitionGateway } from 'gateways/BodyRecognition.gateway';
import { SketchSettingsGateway } from 'gateways/SketchSettings.gateway';
import { SketchSettingsService } from 'services/Sketch.service';
import { SketchPresetsService } from 'services/SketchPresets.service';

@Module({
  imports: [],

  providers: [
    SketchPresetsService,
    SketchSettingsService,
    BodyRecognitionGateway,
    SketchSettingsGateway,
  ],
})
export class AppModule {}
