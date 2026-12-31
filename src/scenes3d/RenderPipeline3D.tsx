import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Mesh } from 'three';
import { Stage, Tag } from './common';

const STAGES = [
  ['1. Blender asset', 'Export .glb with Draco mesh compression, keep it in object storage and serve it through a CDN.'],
  ['2. API and job queue', 'Validate the request, return a job id at once and queue the render so HTTP never blocks.'],
  ['3. GPU render nodes', 'Stateless workers pull jobs in parallel, autoscale on queue depth and upload results.'],
  ['4. WebGL client', 'Polls or subscribes for job status, then loads the result with Three.js.'],
];
const X = [-6, -2, 2, 6];
const glow = (color: string) => <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />;

function Pipeline({ pick }: { pick: (i: number) => void }) {
  const spin = useRef<(Mesh | null)[]>([]);
  const packets = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }, delta) => {
    spin.current.forEach((m) => { if (m) { m.rotation.x += delta * 0.7; m.rotation.y += delta; } });
    packets.current.forEach((m, i) => { if (m) m.position.x = -6 + ((clock.elapsedTime * 2 + i * 1.5) % 12); });
  });
  const parts = [
    <mesh ref={(m) => { spin.current[0] = m; }}><icosahedronGeometry args={[0.9]} /><meshBasicMaterial color="#22d3ee" wireframe /></mesh>,
    <>{[-0.6, 0, 0.6].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.4, 0.4, 0.8]} />{glow('#6366f1')}</mesh>)}</>,
    <>{[-1.2, 0, 1.2].map((y, i) => <mesh key={y} position={[0, y, 0]} ref={(m) => { spin.current[i + 1] = m; }}><boxGeometry args={[0.7, 0.7, 0.7]} />{glow('#fb923c')}</mesh>)}</>,
    <>
      <mesh><boxGeometry args={[2, 1.4, 0.1]} /><meshStandardMaterial color="#1e293b" /></mesh>
      <mesh position={[0, 0, 0.4]} ref={(m) => { spin.current[4] = m; }}><torusKnotGeometry args={[0.3, 0.1, 64, 8]} />{glow('#22d3ee')}</mesh>
    </>,
  ];
  return (
    <group>
      {parts.map((part, i) => (
        <group key={i} position={[X[i], 0, 0]} onClick={(e) => { e.stopPropagation(); pick(i); }}>
          {part}
          <Tag position={[0, -2.3, 0]} onClick={() => pick(i)}>{STAGES[i][0]}</Tag>
        </group>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} ref={(m) => { packets.current[i] = m; }}><sphereGeometry args={[0.12, 8, 8]} /><meshBasicMaterial color="#facc15" toneMapped={false} /></mesh>
      ))}
    </group>
  );
}

export default function RenderPipeline3D() {
  const [selected, setSelected] = useState(0);
  return (
    <Stage hud={<p role="status"><b className="text-cyan-200">{STAGES[selected][0]}.</b> {STAGES[selected][1]}</p>}>
      <Pipeline pick={setSelected} />
    </Stage>
  );
}
