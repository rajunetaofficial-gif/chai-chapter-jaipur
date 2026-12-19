import { createIntroTitleScene, type IntroTitleScene } from './IntroTitleScene';
import type { IntroWorkerMessage } from './introSequence';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<IntroWorkerMessage>) => void) | null;
  postMessage(message: { type: 'ready' | 'failed' | 'frame'; reason?: string; blob?: Blob }): void;
};

let scene: IntroTitleScene | undefined;
let canvas: OffscreenCanvas | undefined;

scope.onmessage = async ({ data }) => {
  try {
    switch (data.type) {
      case 'init':
        canvas = data.canvas;
        scene = createIntroTitleScene(data.canvas, data.viewport, () => scope.postMessage({ type: 'failed' }));
        scope.postMessage({ type: 'ready' });
        break;
      case 'capture':
        scene?.renderFrame(data.elapsed);
        if (canvas) scope.postMessage({ type: 'frame', blob: await canvas.convertToBlob({ type: 'image/png' }) });
        break;
    }
  } catch (error) {
    scene?.dispose();
    scope.postMessage({ type: 'failed', reason: error instanceof Error ? error.message : String(error) });
  }
};
