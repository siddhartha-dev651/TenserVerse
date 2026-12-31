import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import { Vector3, type Mesh } from 'three';
import { Stage, Tag, type V } from './common';

const SIZES = [4, 6, 6, 5, 3];
const NAMES = ['Input', 'Conv', 'Dense 1', 'Dense 2', 'Output'];
const NODES = SIZES.flatMap((n, l) => Array.from({ length: n }, (_, i) => ({ l, p: [(l - 2) * 2.6, (i - (n - 1) / 2) * 0.9, i % 2 ? 0.6 : -0.6] as V })));
const EDGES = NODES.flatMap((a, i) => NODES.flatMap((b, j) => (b.l === a.l + 1 ? [[i, j]] : [])));
const pickDropped = () => new Set([1, 2, 3].flatMap((l) =>
  NODES.flatMap((n, k) => (n.l === l ? [k] : [])).sort(() => Math.random() - 0.5).slice(0, SIZES[l] >> 1)));

function Net({ run, dropped }: { run: number; dropped: Set<number> }) {
  const pulses = useRef<(Mesh | null)[]>([]);
  const nodes = useRef<(Mesh | null)[]>([]);
  const state = useRef({ run: 0, t: 0, target: new Vector3() });
  const live = EDGES.filter(([a, b]) => !dropped.has(a) && !dropped.has(b));
  useFrame((_, delta) => {
    const s = state.current;
    if (s.run !== run) { s.run = run; s.t = 0; }
    s.t = Math.min(s.t + delta * 1.1, 5);
    live.forEach(([a, b], k) => {
      const mesh = pulses.current[k];
      if (!mesh) return;
      const f = s.t - NODES[a].l;
      mesh.visible = f >= 0 && f < 1;
      if (mesh.visible) mesh.position.fromArray(NODES[a].p).lerp(s.target.fromArray(NODES[b].p), f);
    });
    nodes.current.forEach((mesh, k) => mesh?.scale.setScalar(Math.abs(s.t - NODES[k].l) < 0.25 && !dropped.has(k) ? 1.5 : 1));
  });
  return (
    <group>
      <Line segments points={live.flatMap(([a, b]) => [NODES[a].p, NODES[b].p])} color="#6366f1" lineWidth={1} transparent opacity={0.35} />
      {NODES.map((n, k) => {
        const off = dropped.has(k);
        const color = off ? '#334155' : n.l === 4 ? '#fb923c' : '#22d3ee';
        return (
          <mesh key={k} position={n.p} ref={(m) => { nodes.current[k] = m; }}>
            <sphereGeometry args={[0.25, 24, 24]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={off ? 0 : 0.8} transparent opacity={off ? 0.25 : 0.8} roughness={0.15} />
          </mesh>
        );
      })}
      {live.map((_, k) => (
        <mesh key={k} visible={false} ref={(m) => { pulses.current[k] = m; }}>
          <sphereGeometry args={[0.07, 8, 8]} /><meshBasicMaterial color={k % 2 ? '#fb923c' : '#22d3ee'} toneMapped={false} />
        </mesh>
      ))}
      {NAMES.map((name, l) => <Tag key={name} position={[(l - 2) * 2.6, -3.2, 0]}>{name}</Tag>)}
    </group>
  );
}

export default function NeuralNet3D() {
  const [run, setRun] = useState(1);
  const [dropped, setDropped] = useState(new Set<number>());
  const on = dropped.size > 0;
  return (
    <Stage hud={
      <>
        <button className="chip chip-on" onClick={() => { setRun(run + 1); if (on) setDropped(pickDropped()); }}>Trigger Forward Pass</button>
        <button aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`} onClick={() => { setDropped(on ? new Set() : pickDropped()); setRun(run + 1); }}>Dropout (50%)</button>
        <span>{on ? 'Half of each hidden layer is off. AlexNet used dropout in its dense layers.' : 'All neurons active.'}</span>
      </>
    }>
      <Net run={run} dropped={dropped} />
    </Stage>
  );
}
