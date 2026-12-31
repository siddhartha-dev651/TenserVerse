import { useState } from 'react';
import { useSteps } from './useSteps';

// Toy 4-D embedding: keyword counts for refund, shipping, warranty, account.
const DIMS = [['refund', 'return', 'money', 'paise'], ['ship', 'deliver', 'order'], ['warranty', 'repair', 'broken', 'kharab'], ['password', 'login', 'account', 'reset']];
const CHUNKS = [
  'Refunds: return within 7 days and money goes back to the original method.',
  'Shipping: orders are delivered in 3 to 5 working days.',
  'Warranty: broken devices get free repair for 1 year.',
  'Account: reset your password from the login page.',
];
const embed = (s: string) => DIMS.map((d) => d.filter((w) => s.toLowerCase().includes(w)).length);
const cosine = (a: number[], b: number[]) => {
  const dot = a.reduce((n, x, i) => n + x * b[i], 0);
  return dot ? dot / (Math.hypot(...a) * Math.hypot(...b)) : 0;
};

export default function RagSimulator() {
  const [query, setQuery] = useState('My device is broken, can you repair it?');
  const { step, start, reset } = useSteps(3);
  const vector = embed(query);
  const ranked = CHUNKS.map((text) => ({ text, score: cosine(vector, embed(text)) })).sort((a, b) => b.score - a.score);
  return (
    <div className="glass space-y-3 p-5">
      <h3 className="font-bold text-white">RAG simulator</h3>
      <input value={query} aria-label="Query" onChange={(e) => { setQuery(e.target.value); reset(); }}
        className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2" />
      <button onClick={start} className="chip chip-on">Run retrieval</button>
      {step >= 1 && <p className="text-cyan-200">Toy embedding: [{vector.join(', ')}]</p>}
      {step >= 2 && ranked.map((c, i) => (
        <div key={c.text} className={`rounded-lg border p-2 text-sm ${i === 0 && c.score > 0 ? 'border-orange-400' : 'border-white/10'}`}>
          <span className="text-orange-300">Cosine {c.score.toFixed(2)}</span> {c.text}
          <div className="mt-1 h-1 rounded bg-cyan-400 transition-all" style={{ width: `${c.score * 100}%` }} />
        </div>
      ))}
      {step >= 3 && <p className="text-emerald-200">Grounded answer: {ranked[0].score > 0 ? ranked[0].text : 'Not found in the documents.'}</p>}
    </div>
  );
}
