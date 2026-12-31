import { QuadraticBezierLine } from '@react-three/drei';
import { useState } from 'react';
import { Stage, Tag, type V } from './common';

const WORDS = ['The', 'student', 'submitted', 'assignment', 'because', 'he', 'completed', 'it'];
// Illustrative weights: HEADS[head][source] = { target: weight }
const HEADS: Record<number, number>[][] = [
  [{ 1: 0.7 }, { 2: 0.4, 5: 0.3 }, { 1: 0.45, 3: 0.4 }, { 2: 0.5, 7: 0.3 }, { 2: 0.35, 6: 0.35 }, { 1: 0.72 }, { 7: 0.4, 5: 0.35 }, { 3: 0.74 }],
  [{ 1: 0.8 }, { 0: 0.3, 2: 0.45 }, { 3: 0.45, 4: 0.3 }, { 2: 0.6 }, { 5: 0.35, 6: 0.4 }, { 6: 0.55, 1: 0.2 }, { 5: 0.45, 7: 0.4 }, { 6: 0.6 }],
];
const row = (head: number, source: number) => {
  const spec = HEADS[head][source];
  const given = Object.values(spec);
  const rest = (1 - given.reduce((a, b) => a + b, 0)) / (WORDS.length - given.length);
  return WORDS.map((_, t) => spec[t] ?? rest);
};
const POS: V[] = WORDS.map((_, i) => {
  const a = (i - 3.5) * 0.34;
  return [Math.sin(a) * 7, i % 2 ? 0.9 : 0, (1 - Math.cos(a)) * 7];
});

export default function AttentionBeams3D() {
  const [source, setSource] = useState(5);
  const [head, setHead] = useState(0);
  const weights = head < 2 ? row(head, source) : row(0, source).map((w, i) => (w + row(1, source)[i]) / 2);
  const top = weights.reduce((best, w, i) => (i !== source && (best < 0 || w > weights[best]) ? i : best), -1);
  return (
    <Stage camera={[0, 4, 14]} hud={
      <>
        {['Head 1', 'Head 2', 'Multi-Head'].map((name, i) => (
          <button key={name} aria-pressed={head === i} onClick={() => setHead(i)} className={`chip ${head === i ? 'chip-on' : ''}`}>{name}</button>
        ))}
        <span role="status">“{WORDS[source]}” → “{WORDS[top]}” {Math.round(weights[top] * 100)}% (illustrative{head === 2 ? ', average of both heads' : ''})</span>
      </>
    }>
      {WORDS.map((word, i) => (
        <group key={word}>
          <mesh position={POS[i]} onClick={(e) => { e.stopPropagation(); setSource(i); }}>
            <boxGeometry args={[1.5, 0.6, 0.35]} />
            <meshStandardMaterial color={i === source ? '#fb923c' : '#6366f1'} emissive={i === source ? '#fb923c' : '#6366f1'} emissiveIntensity={0.4 + weights[i]} transparent opacity={0.8} />
          </mesh>
          <Tag position={POS[i]} onClick={() => setSource(i)}>{word}</Tag>
        </group>
      ))}
      {weights.map((w, t) => t !== source && (
        <QuadraticBezierLine key={`${head}-${source}-${t}`} start={POS[source]} end={POS[t]}
          mid={[(POS[source][0] + POS[t][0]) / 2, 1.5 + w * 4, (POS[source][2] + POS[t][2]) / 2]}
          color={t === top ? '#fb923c' : '#22d3ee'} lineWidth={1 + w * 10} transparent opacity={0.2 + w * 0.8} />
      ))}
    </Stage>
  );
}
