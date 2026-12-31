import { Bounds, Html, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';

export type V = [number, number, number];

export function Stage({ children, hud, camera = [0, 2, 12], spin = false }: { children: ReactNode; hud: ReactNode; camera?: V; spin?: boolean }) {
  return (
    <>
      <Canvas camera={{ position: camera, fov: 50 }} dpr={[1, 1.5]}>
        <color attach="background" args={['#070b18']} />
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 6, 8]} intensity={120} />
        <Bounds fit observe margin={1.2}>{children}</Bounds>
        <OrbitControls makeDefault enablePan={false} autoRotate={spin} autoRotateSpeed={0.6} />
      </Canvas>
      <div className="absolute inset-x-2 bottom-2 z-10 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-slate-950/80 p-2 text-xs">{hud}</div>
    </>
  );
}

export function Tag({ position, children, onClick }: { position: V; children: ReactNode; onClick?: () => void }) {
  return (
    <Html position={position} center zIndexRange={[5, 0]}>
      <button onClick={onClick} className="whitespace-nowrap rounded bg-slate-950/70 px-1 text-[11px] text-slate-100">{children}</button>
    </Html>
  );
}
