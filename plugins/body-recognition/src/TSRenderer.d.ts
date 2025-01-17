import { RendererOptions, Renderer } from '@igrajs/base/class/index.js';
import { Video } from '@igrajs/base/resources/index.js';
export type TSBackend = 'webgl' | 'webgpu' | 'cpu' | 'gpu';
export declare const TSBackend: TSBackend[];
export type TSRendererOptions = RendererOptions & {
    backend?: TSBackend;
};
export declare const TSRendererOptions: TSRendererOptions;
export declare abstract class TSRenderer<TData = any> extends Renderer<TData> {
    constructor(options: TSRendererOptions, video?: Video, namespace?: string);
    options: TSRendererOptions;
    init(): Promise<this>;
}
//# sourceMappingURL=TSRenderer.d.ts.map