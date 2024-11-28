import { SketchPreset, AllSketchPresets } from '@sacredjs/common/types';
import path from 'path';
import fs from 'fs/promises';
import { readJsonFile, writeJsonFile } from '@sacredjs/common/json';
import { Injectable } from '@nestjs/common';
import { deleteFile, readDirs } from '@sacredjs/common/file';

const PRESETS_DIR = '../../presets';

@Injectable()
export class SketchPresetsService {
  async save(preset: SketchPreset) {
    this.prepare(preset);

    await writeJsonFile(
      preset,
      PRESETS_DIR,
      preset.sketch,
      `${preset.id}.json`,
    );
  }

  private prepare(preset: SketchPreset) {
    preset.sketch = preset.settings.name;
    preset.id = this.createId(preset);
  }

  async delete(preset: SketchPreset) {
    await deleteFile(PRESETS_DIR, preset.sketch, `${preset.id}.json`);
  }

  private createId(preset: SketchPreset): string {
    return `${preset.sketch}-${preset.title}-${Date.now()}`.replaceAll(
      ' ',
      '_',
    );
  }

  async entries(): Promise<AllSketchPresets> {
    const presets: AllSketchPresets = {};

    for await (const sketchName of readDirs(PRESETS_DIR)) {
      const dirPath = path.join(PRESETS_DIR, sketchName);
      const files = await fs.readdir(dirPath);

      presets[sketchName] ??= {};

      for (const presetFileName of files.filter((f) => f.endsWith('.json'))) {
        const preset: SketchPreset = await readJsonFile(
          dirPath,
          presetFileName,
        );

        if (preset) presets[preset.sketch][preset.title] = preset;
      }
    }

    return presets;
  }
}
