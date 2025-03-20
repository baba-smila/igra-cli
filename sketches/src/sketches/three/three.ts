import { sketch } from '@core';
import '@core/art/equations';
import { ThreeSettings } from './three.settings';
import '@/config';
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
import * as THREE from 'three';
import * as Tone from 'tone';

const settings: ThreeSettings = {
  name: 'Three',
  scale: 0.7,
  general: {
    render: {
      context: 'webgl',
    },
  },
};
// TODO: Add React & Three Fiber support
sketch(
  settings,
  async ({ audio, width, height, include }) => {
    const three = include(THREE);
    const tone = include(Tone);
    const { scale } = settings;

    const scene = new Scene();
    const camera = new PerspectiveCamera(75, width / height, 0.1, 1000);
    const geometry = new BoxGeometry(scale * 5, scale * 5, scale * 5);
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
      scale: {
        step: 0.01,
        max: 1,
      },
    },
  },
);
