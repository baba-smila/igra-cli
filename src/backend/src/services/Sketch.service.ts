import { Injectable } from '@nestjs/common';
import { readJsonFile, writeJsonFile } from '@sacredjs/common/json';
import { SketchSettingsBase } from '@sacredjs/common/types';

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
