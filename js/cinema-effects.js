// The Ultra renderer is loaded on demand. The composer owns the swap
// targets. Each pass owns and disposes its own materials and mip chain.
import { Vector2 } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createEffects(renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  const initialRatio = renderer.getPixelRatio();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new Vector2(1, 1), 0.18, 0.32, 1.14));
  composer.addPass(new OutputPass());
  return {
    render: () => composer.render(),
    resize(width, height, ratio) {
      // Input in physical pixels. Keep the original composer scale fixed
      // instead of reallocating every render target twice on a DPR change.
      composer.setSize((width * ratio) / initialRatio, (height * ratio) / initialRatio);
    },
    dispose() {
      for (const pass of composer.passes) pass.dispose();
      composer.dispose();
    },
  };
}
