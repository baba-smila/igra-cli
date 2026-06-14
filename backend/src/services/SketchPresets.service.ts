import {
  SketchPreset,
  AllSketchPresets,
} from '@igrajs/core/types/sketch/SketchPreset.js';
import path from 'path';
import fs from 'fs/promises';
import { readJsonFile, writeJsonFile } from '@igrajs/core/json.js';
import { Injectable } from '@nestjs/common';
import {
  deleteFile,
  readDirs,
  replaceIllegalFileChars,
} from '@igrajs/core/file.js';

const PRESETS_DIR = '../presets';

@Injectable()
export class SketchPresetsService {
  async save(preset: SketchPreset) {
    await writeJsonFile(
      preset,
      PRESETS_DIR,
      preset.sketch,
      this.getFileName(preset),
    );
  }

  async delete(preset: SketchPreset) {
    await deleteFile(PRESETS_DIR, preset.sketch, this.getFileName(preset));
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

        if (preset) presets[preset.sketch][preset.name] = preset;
      }
    }

    return presets;
  }

  private getFileName(preset: SketchPreset): string {
    return replaceIllegalFileChars(`${preset.sketch}_${preset.name}.json`);
  }
}
