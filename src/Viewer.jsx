import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Box3, Color, Euler, MathUtils, Vector3, ACESFilmicToneMapping } from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { dimensions, reference, slideTravel } from './config/assembly';
import { finishes } from './data/deviceRecords';

const base = import.meta.env.BASE_URL;
const draco = new DRACOLoader().setDecoderPath(base + 'decoders/draco/');
const ktx = new WeakMap();
function configure(loader, renderer) {
  if (!ktx.has(renderer)) {
    ktx.set(renderer, new KTX2Loader().setTranscoderPath(base + 'decoders/basis/').detectSupport(renderer));
  }
  loader.setDRACOLoader(draco).setKTX2Loader(ktx.get(renderer));
}

function Part({ entry, source, motion, selected, finish, reduced, onPick, onHover }) {
  const group = useRef();
  const [hovered, setHovered] = useState(false);
  const { model, surfaces } = useMemo(() => {
    const root = source.scene.clone(true);
    const surfaces = [];
    root.traverse(node => {
      if (node.isMesh) {
        node.material = node.material.clone();
        node.castShadow = true;
        if (entry.group === 'face' && node.material.color) {
          surfaces.push({ material: node.material, original: node.material.color.clone() });
        }
      }
    });
    return { model: root, surfaces };
  }, [source, entry.group]);
  const targetColor = useMemo(() => finish ? new Color(finish) : null, [finish]);

  useEffect(() => {
    model.traverse(node => {
      if (node.isMesh && node.material.emissive) {
        node.material.emissive.set(selected || hovered ? '#a081d1' : '#000000');
        node.material.emissiveIntensity = selected ? .32 : .16;
      }
    });
  }, [model, selected, hovered]);

  useEffect(() => () => model.traverse(node => {
    if (node.isMesh) node.material.dispose();
  }), [model]);

  useFrame((_, delta) => {
    const blend = reduced ? 1 : 1 - Math.exp(-9 * delta);
    for (const { material, original } of surfaces) {
      material.color.lerp(targetColor ?? original, blend);
    }
    group.current.position.set(...entry.position);
    for (let index = 0; index < 3; index++) {
      group.current.position.setComponent(index, entry.position[index]
        + entry.exploded[index] * motion.current.explode
        + (entry.slide ? slideTravel[index] * motion.current.slide : 0));
    }
  });

  return <group ref={group} name={entry.id} position={entry.position} rotation={entry.rotation} scale={entry.scale}
    onPointerOver={event => { event.stopPropagation(); setHovered(true); onHover(true); }}
    onPointerOut={() => { setHovered(false); onHover(false); }}
    onClick={event => { event.stopPropagation(); if (event.delta < 5) onPick(entry.id); }}>
    <primitive object={model} />
  </group>;
}

function Parts({ entries, slide, explode, selected, groupSelection, appearance, highlights, onPick, onHover, reduced }) {
  const gl = useThree(state => state.gl);
  const gltfs = useLoader(GLTFLoader, entries.map(entry => base + entry.file), loader => configure(loader, gl));
  const motion = useRef({ slide, explode });
  useFrame((_, dt) => {
    const state = motion.current;
    const approach = (current, goal) => reduced || Math.abs(current - goal) < .0001
      ? goal : MathUtils.damp(current, goal, 8, dt);
    state.slide = approach(state.slide, explode > 0 || state.explode > .006 ? 0 : slide);
    state.explode = approach(state.explode, state.slide > .006 ? 0 : explode);
  }, -1);
  return entries.map((entry, index) => {
    const surface = entry.id === 'faceplate' ? 'faceplate' : 'controls';
    const finish = entry.group === 'face' && appearance ? finishes[surface][appearance[surface]]?.color : undefined;
    return <Part key={entry.id} entry={entry} source={gltfs[index]} finish={finish} reduced={reduced}
      motion={motion} selected={selected === entry.id || groupSelection === entry.group || highlights?.includes(entry.group)}
      onPick={onPick} onHover={onHover} />;
  });
}

function Reference({ source, overlay }) {
  const scene = useMemo(() => {
    const model = source.scene.clone(true);
    if (overlay) model.traverse(node => {
      if (!node.isMesh) return;
      node.material = node.material.clone();
      node.material.transparent = true;
      node.material.opacity = .28;
      node.material.depthWrite = false;
      node.material.depthTest = false;
      if ('transmission' in node.material) node.material.transmission = 0;
      node.renderOrder = 2;
    });
    return model;
  }, [source, overlay]);
  useEffect(() => () => {
    if (overlay) scene.traverse(node => { if (node.isMesh) node.material.dispose(); });
  }, [scene, overlay]);
  return <primitive object={scene} />;
}

function Scene({ view, cameraVersion, referenceOnly, overlay, onReady, ...parts }) {
  const controls = useRef();
  const { gl, camera, size } = useThree();
  const model = useLoader(GLTFLoader, base + reference, loader => configure(loader, gl));
  const bounds = useMemo(() => new Box3().setFromObject(model.scene), [model]);
  const exploded = parts.explode > 0 && !referenceOnly;
  const open = parts.slide > 0 && !referenceOnly;

  useEffect(() => {
    const corners = [];
    function addCorners(min, max, transform = point => point) {
      for (const x of [min.x, max.x]) {
        for (const y of [min.y, max.y]) {
          for (const z of [min.z, max.z]) corners.push(transform(new Vector3(x, y, z)));
        }
      }
    }
    if (exploded) {
      for (const entry of parts.entries) {
        const half = new Vector3(...dimensions[`${entry.id}.glb`]).multiplyScalar(.5);
        const location = new Vector3(...entry.position).add(new Vector3(...entry.exploded));
        const rotation = new Euler(...entry.rotation);
        const scale = new Vector3(...entry.scale);
        addCorners(half.clone().negate(), half, point => point.multiply(scale).applyEuler(rotation).add(location));
      }
    } else {
      const min = bounds.min.clone();
      if (open) min.z += slideTravel[2];
      addCorners(min, bounds.max);
    }
    const frame = new Box3().setFromPoints(corners);
    const center = frame.getCenter(new Vector3());
    const directions = { front: [0, 1, .001], rear: [0, -1, .001], iso: [.26, .84, .48] };
    const direction = new Vector3(...directions[view]).normalize();
    const right = new Vector3(0, 1, 0).cross(direction).normalize();
    const up = direction.clone().cross(right);
    const vertical = Math.tan(MathUtils.degToRad(camera.fov / 2));
    const horizontal = vertical * size.width / Math.max(1, size.height);
    let distance = .14;
    for (const point of corners) {
      const corner = point.sub(center);
      const projected = Math.max(Math.abs(corner.dot(right)) / horizontal, Math.abs(corner.dot(up)) / vertical);
      distance = Math.max(distance, corner.dot(direction) + projected * 1.19);
    }
    const orbit = controls.current;
    const damping = orbit.enableDamping;
    orbit.enableDamping = false;
    orbit.update();
    camera.position.copy(center).addScaledVector(direction, distance);
    orbit.target.copy(center);
    orbit.update();
    orbit.enableDamping = damping;
  }, [bounds, camera, cameraVersion, exploded, open, size.width, size.height, view]);

  useEffect(() => { onReady(); }, [onReady]);

  return <>
    <OrbitControls ref={controls} enablePan={false} enableDamping={!parts.reduced} minDistance={.14} maxDistance={1.8}
      zoomSpeed={.7} rotateSpeed={.65} />
    <ambientLight intensity={.48} />
    <directionalLight position={[.3, .65, .4]} intensity={2.1} />
    <Environment resolution={128}>
      <Lightformer position={[.3, 1.6, .5]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 2]} intensity={3} />
      <Lightformer position={[-1, .4, -.8]} rotation={[0, Math.PI / 2, 0]} scale={[2, 1]} intensity={1.6} />
      <Lightformer position={[0, -1.2, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={2} intensity={1.1} />
    </Environment>
    {!exploded && view !== 'rear' && <ContactShadows position={[0, -.018, -.024]} scale={.57} far={.11}
      opacity={.33} blur={2.8} resolution={256} />}
    {referenceOnly ? <Reference source={model} /> : <Parts {...parts} />}
    {!referenceOnly && overlay && <Reference source={model} overlay />}
  </>;
}

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <div className="viewer-status" role="alert">The 3D model could not load. Refresh to retry or check that WebGL is available.</div> : this.props.children;
  }
}

export default function Viewer({ ready, ...props }) {
  const [hovered, setHovered] = useState(false);
  useEffect(() => { setHovered(false); }, [props.referenceOnly]);
  return <div className={`canvas-wrap ${hovered ? 'part-hover' : ''}`}>
    <ViewerBoundary>
      <Canvas dpr={[1, 1.5]} camera={{ fov: 35, near: .003, far: 15, position: [.15, .35, .23] }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
        fallback={<div className="viewer-status">WebGL is required for the 3D viewer.</div>}>
        <Suspense fallback={null}><Scene {...props} onHover={setHovered} /></Suspense>
      </Canvas>
      {!ready && <div className="viewer-status loading" role="status">Loading Shapr3D model…</div>}
    </ViewerBoundary>
  </div>;
}
