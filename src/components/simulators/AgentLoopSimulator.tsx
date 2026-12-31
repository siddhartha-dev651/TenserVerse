import { useState } from 'react';
import { useSteps } from './useSteps';

export default function AgentLoopSimulator() {
  const [amount, setAmount] = useState(2500);
  const tax = Math.round(amount * 18) / 100;
  const total = Math.round((amount + tax) * 100) / 100;
  const trace = [
    ['Thought', `I need 18% of ₹${amount}. Use the calculator.`],
    ['Tool call', `calculator("${amount} * 0.18")`],
    ['Observation', `${tax}`],
    ['Thought', 'Now add the tax to the base amount.'],
    ['Tool call', `calculator("${amount} + ${tax}")`],
    ['Observation', `${total}`],
    ['Final answer', `18% GST is ₹${tax}, total ₹${total}.`],
  ];
  const { step, start, reset } = useSteps(trace.length);
  return (
    <div className="glass space-y-3 p-5">
      <h3 className="font-bold text-white">Agent loop (scripted ReAct demo)</h3>
      <label className="block text-sm">Amount for 18% GST, in ₹{' '}
        <input type="number" min={0} value={amount} onChange={(e) => { setAmount(Number(e.target.value)); reset(); }}
          className="w-28 rounded-lg border border-white/10 bg-black/30 px-2 py-1" />
      </label>
      <button onClick={start} className="chip chip-on">Run agent</button>
      <ol className="space-y-2 text-sm">
        {trace.slice(0, step).map(([kind, text], i) => (
          <li key={i} className="border-l-2 border-indigo-400 pl-3"><span className="text-indigo-300">{kind}:</span> {text}</li>
        ))}
      </ol>
    </div>
  );
}
