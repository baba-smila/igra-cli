import { BodyRecognition } from './BodyRecognition.js';
import { Plugin } from '@igrajs/core/types/plugins.js';
import { IgraContext } from '@igrajs/core/types/IgraContext.js';
import { BodyRecognitionOptions } from './BodyRecognition.types.js';
import { PaneBindings } from '@igrajs/base/types/index.js';
export declare class BodyRecognitionPlugin implements Plugin<BodyRecognition, BodyRecognitionOptions> {
    defaults: BodyRecognitionOptions;
    options: BodyRecognitionOptions;
    bindings: PaneBindings<BodyRecognitionOptions>;
    loadBindings(): Promise<void>;
    createApi(options: BodyRecognitionOptions, _context: IgraContext): Promise<BodyRecognition>;
}
//# sourceMappingURL=BodyRecognition.plugin.d.ts.map