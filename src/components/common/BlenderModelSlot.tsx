import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import type { Group, Mesh } from 'three';

export interface BlenderModelSlotProps {
  file: string;
  height?: number | string;
  className?: string;
}

const SPIN_SPEED = 0.35; // radians per second

function Model({ url }: { url: string }) {
  // false, false: no Draco or Meshopt decoders, so nothing is fetched from a CDN
  const { scene } = useGLTF(url, false, false);
  // Clone so the same model can appear in several slots at once
  const object = useMemo(() => scene.clone(true), [scene]);
  const spin = useRef<Group>(null);

  useFrame((_, delta) => {
    if (spin.current) spin.current.rotation.y += delta * SPIN_SPEED;
  });

  return (
    <group ref={spin}>
      <primitive object={object} />
    </group>
  );
}

function Loading() {
  const ref = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 1.5;
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.6, 1]} />
      <meshBasicMaterial color="#6366f1" wireframe />
    </mesh>
  );
}

function WireframeFallback() {
  const spin = useRef<Group>(null);
  useFrame((_, delta) => {
    if (spin.current) spin.current.rotation.y += delta * SPIN_SPEED;
  });
  return (
    <group ref={spin}>
      <mesh>
        <icosahedronGeometry args={[1.0, 1]} />
        <meshBasicMaterial color="#22d3ee" wireframe />
      </mesh>
      <mesh>
        <octahedronGeometry args={[0.55]} />
        <meshBasicMaterial color="#fb923c" wireframe />
      </mesh>
    </group>
  );
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#c7d2fe', '#1e1b4b', 0.9]} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, 2, -3]} intensity={2} color="#22d3ee" />
      <directionalLight position={[4, -1, -4]} intensity={1.6} color="#6366f1" />
      {/* Reflections rendered on-device (no HDRI file): metals need something to reflect */}
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2} position={[0, 4, 3]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.5} color="#6366f1" position={[-4, 0, 1]} scale={[2, 5, 1]} target={[0, 0, 0]} />
        <Lightformer intensity={1.2} color="#22d3ee" position={[4, 1, -1]} scale={[2, 4, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

/** Vertical swipes scroll the page; horizontal drags still orbit. */
function AllowPageScroll() {
  const element = useThree((s) => (s.events.connected as HTMLElement | undefined) ?? s.gl.domElement);
  useEffect(() => {
    element.style.touchAction = 'pan-y';
  }, [element]);
  return null;
}

class ModelBoundary extends Component<
  { url?: string; fallback: ReactNode; onError?: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (this.props.url) {
      useGLTF.clear(this.props.url); // drop the cached failure so a remount can retry
      console.warn(`BlenderModelSlot: could not show ${this.props.url}`, error);
    }
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function normalizeGlbFile(file: string): string {
  const basename = (file ?? '').trim().split(/[\\/]/).pop()?.trim() ?? '';
  if (!basename) return '';
  return /\.glb$/i.test(basename) ? basename : `${basename}.glb`;
}

export function BlenderModelSlot({ file, height, className }: BlenderModelSlotProps) {
  const fileName = normalizeGlbFile(file);
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const url = fileName ? `${base}models/${fileName}` : '';
  const label = fileName.replace(/\.glb$/i, '').replace(/[-_]+/g, ' ');
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setMissing(false);
  }, [url]);

  if (!fileName) {
    return (
      <figure className={`glass overflow-hidden shadow-[0_0_40px_#6366f133] ${className ?? ''}`.trim()}>
        <div
          className={height === undefined ? 'grid h-64 place-items-center p-6 text-center text-sm text-slate-400 lg:h-80' : 'grid place-items-center p-6 text-center text-sm text-slate-400'}
          style={height === undefined ? undefined : { width: '100%', height }}
          role="status"
        >
          No 3D model file specified.
        </div>
        <figcaption className="border-t border-white/10 p-3 text-xs text-slate-400">
          No .glb model assigned
        </figcaption>
      </figure>
    );
  }

  const outerFallback = (
    <div
      className="grid h-full place-items-center p-6 text-center text-sm text-indigo-200"
      role="status"
    >
      3D preview unavailable on this device.
    </div>
  );

  return (
    <figure className={`glass overflow-hidden shadow-[0_0_40px_#6366f133] ${className ?? ''}`.trim()}>
      <div
        className={height === undefined ? 'h-64 lg:h-80' : undefined}
        style={height === undefined ? undefined : { width: '100%', height }}
        role="img"
        aria-label={`3D model: ${label}`}
      >
        <ModelBoundary key={`canvas-${url}`} fallback={outerFallback}>
          <Canvas key={url} dpr={[1, 1.5]} camera={{ position: [0, 0.8, 3.6], fov: 40 }}>
            <Lighting />
            <ModelBoundary
              key={url}
              url={url}
              fallback={<WireframeFallback />}
              onError={() => setMissing(true)}
            >
              <Suspense fallback={<Loading />}>
                <Model key={url} url={url} />
              </Suspense>
            </ModelBoundary>
            <OrbitControls
              enableDamping
              dampingFactor={0.08}
              enablePan={false}
              enableZoom={false}
              minPolarAngle={Math.PI / 4}
              maxPolarAngle={Math.PI * 0.65}
            />
            <AllowPageScroll />
          </Canvas>
        </ModelBoundary>
      </div>
      <figcaption className="border-t border-white/10 p-3 text-xs text-slate-400">
        {missing ? `Placeholder shown. Add public/models/${fileName}` : fileName}
      </figcaption>
    </figure>
  );
}

export default BlenderModelSlot;
