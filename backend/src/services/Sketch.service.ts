import { Injectable } from '@nestjs/common';
import { readJsonFile, writeJsonFile } from '@igrajs/base/json.js';
import { SketchSettingsBase } from '@igrajs/base/types/index.js';

const STATE_DIR = '../../settings';

@Injectable()
export class SketchSettingsService {
  async save(settings: SketchSettingsBase, original = false) {
    await writeJsonFile(
      settings,
      STATE_DIR,
      `${settings.name + (original ? '.original' : '')}.json`,
    );
  }

  load(name: string, original = false): Promise<SketchSettingsBase> {
    return readJsonFile(
      STATE_DIR,
      `${name + (original ? '.original' : '')}.json`,
    );
  }
}
