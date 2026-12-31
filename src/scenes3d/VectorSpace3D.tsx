import { Line } from '@react-three/drei';
import { useState } from 'react';
import { Quaternion, Vector3 } from 'three';
import { Stage, Tag, type V } from './common';

const C = ['#818cf8', '#fb923c', '#22d3ee'];
const WORDS: [string, V, number][] = [
  ['King', [-4, 2, 0], 0], ['Queen', [-4, 2.15, 2.1], 0], ['Man', [-4, -0.5, 0], 0], ['Woman', [-4, -0.5, 2], 0],
  ['आम (Mango)', [2, 3.5, 0], 1], ['फल', [3, 3.6, 0.8], 1], ['खाता', [1.3, 4, -1.2], 1],
  ['आम (Common)', [4, -0.5, -3], 1], ['आदमी', [5, -0.3, -2], 1], ['शहर', [3.2, -1.4, -3.6], 1],
  ['API', [0, -3, 2], 2], ['Token', [2.2, -3.4, 2], 2], ['LLM', [1, -2, 3.2], 2], ['Vector', [1.5, -4.2, 0.8], 2],
];
const cosine = (a: V, b: V) => (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b));

function Arrow({ from, to }: { from: V; to: V }) {
  const end = new Vector3(...to);
  const dir = end.clone().sub(new Vector3(...from)).normalize();
  return (
    <>
      <Line points={[from, to]} color="#facc15" lineWidth={4} />
      <mesh position={end.addScaledVector(dir, -0.4)} quaternion={new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir)}>
        <coneGeometry args={[0.18, 0.4, 12]} /><meshBasicMaterial color="#facc15" />
      </mesh>
    </>
  );
}

export default function VectorSpace3D() {
  const [selected, setSelected] = useState(0);
  const [analogy, setAnalogy] = useState(true);
  const [word, position] = WORDS[selected];
  const near = WORDS.map(([name, p], i) => ({ i, name, score: cosine(position, p) }))
    .filter((n) => n.i !== selected).sort((a, b) => b.score - a.score).slice(0, 3);
  const [king, , man, woman] = WORDS.map((w) => w[1]);
  const result = king.map((x, i) => x - man[i] + woman[i]) as V;
  return (
    <Stage spin camera={[0, 2, 15]} hud={
      <>
        <button aria-pressed={analogy} onClick={() => setAnalogy(!analogy)} className={`chip ${analogy ? 'chip-on' : ''}`}>King − Man + Woman ≈ Queen</button>
        <span role="status">{word}: {near.map((n) => `${n.name} ${n.score.toFixed(2)}`).join(', ')} (cosine, toy 3D vectors)</span>
      </>
    }>
      {WORDS.map(([name, p, group], i) => {
        const hit = near.find((n) => n.i === i);
        return (
          <group key={name}>
            <mesh position={p} scale={i === selected ? 1.5 : 1} onClick={(e) => { e.stopPropagation(); setSelected(i); }}>
              <sphereGeometry args={[0.25, 24, 24]} />
              <meshStandardMaterial color={C[group]} emissive={C[group]} emissiveIntensity={hit || i === selected ? 1.8 : 0.6} toneMapped={false} />
            </mesh>
            <Tag position={[p[0], p[1] + 0.55, p[2]]} onClick={() => setSelected(i)}>{name}{hit && ` ${hit.score.toFixed(2)}`}</Tag>
          </group>
        );
      })}
      {near.map((n) => <Line key={`${selected}-${n.i}`} points={[position, WORDS[n.i][1]]} color="#22d3ee" lineWidth={1 + n.score * 2} />)}
      {analogy && (
        <>
          <Arrow from={man} to={king} />
          <Arrow from={woman} to={result} />
          <mesh position={result}><sphereGeometry args={[0.5, 10, 10]} /><meshBasicMaterial color="#facc15" wireframe /></mesh>
        </>
      )}
    </Stage>
  );
}
