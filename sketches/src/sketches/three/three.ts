import { sketch } from '@core';
import '@core/art/equations';
import { ThreeSettings } from './three.settings';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import '@/config';
import * as THREE from 'three';
import {
  BoxGeometry,
  Camera,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

const settings: ThreeSettings = {
  name: 'Three',
  canvas: {
    render: {
      context: 'webgl',
    },
  },
  three: {
    scale: 0.7,
  },
};
// TODO: Add React & Three Fiber support
sketch(
  settings,
  async ({ audio, width, height, attachThree }) => {
    const { three: svg } = settings;
    const three = attachThree(WebGLRenderer);

    let scene: Scene;
    let camera: Camera;

    scene = new Scene();
    camera = new PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    const geometry = new BoxGeometry(
      svg.scale * 5,
      svg.scale * 5,
      svg.scale * 5,
    );
    const edges = new EdgesGeometry(geometry);
    const cube = new LineSegments(
      edges,
      new LineBasicMaterial({ color: 0xffffff }),
    );
    // const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
    camera.position.z = 5;

    return ({ d2, width, height, audio, frame }) => {
      // console.dir(three);
      cube.rotation.x = frame / 100;
      cube.rotation.y = frame / 100;
      three.render(scene, camera);
    };
  },
  {
    // plugins: {
    //   audio: AudioAnalysisPlugin,
    // },
    bindings: {
      three: {
        inherit: true,
        scale: {
          step: 0.01,
          max: 1,
        },
      },
    },
  },
);
