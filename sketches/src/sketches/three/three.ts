import { igra } from '@igrajs/core';
import '@igrajs/core/equations';
import { ThreeSettings } from './three.settings';
import { AudioAnalysisPlugin } from '@igrajs/audio-analysis';
import 'defaults';
import * as THREE from 'three';
import { WebGLRenderer } from 'three';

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
  audio: {
    source: 'file',
    file: '10.flac',
  },
};
igra(
  settings,
  ThreeSettings,
  async ({ audio, width, height, three }) => {
    const { three: svg } = settings;

    let scene: THREE.Scene;
    let camera: THREE.Camera;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000,
    );
    const geometry = new THREE.BoxGeometry(
      svg.scale * 5,
      svg.scale * 5,
      svg.scale * 5,
    );
    const edges = new THREE.EdgesGeometry(geometry);
    const cube = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffffff }),
    );
    // const cube = new THREE.Mesh(geometry, material);
    scene.add(cube);
    camera.position.z = 5;

    return ({ d2, three, width, height, audio, mouseDrag, frame }) => {
      // console.dir(three);
      cube.rotation.x = frame / 100;
      cube.rotation.y = frame / 100;
      three.render(scene, camera);
    };
  },
  {
    three: WebGLRenderer,
    plugins: {
      audio: AudioAnalysisPlugin,
    },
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
