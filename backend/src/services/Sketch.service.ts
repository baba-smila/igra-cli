import { Injectable } from '@nestjs/common';
import { readJsonFile, writeJsonFile } from '@igrajs/core/json.js';
import { SketchSettings } from '@igrajs/core/types/sketch/SketchSettings.js';

const STATE_DIR = '../../settings';

@Injectable()
export class SketchSettingsService {
  async save(settings: SketchSettings, original = false) {
    await writeJsonFile(
      settings,
      STATE_DIR,
      `${settings.name + (original ? '.original' : '')}.json`,
    );
  }

  load(name: string, original = false): Promise<SketchSettings> {
    return readJsonFile(
      STATE_DIR,
      `${name + (original ? '.original' : '')}.json`,
    );
  }
}
