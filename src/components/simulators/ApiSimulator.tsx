import { useState } from 'react';
import { useSteps } from './useSteps';

export default function ApiSimulator() {
  const [prompt, setPrompt] = useState('Explain tokens in one line');
  const { step, start, reset } = useSteps(4);
  const body = (v: object) => <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-xs">{JSON.stringify(v, null, 2)}</pre>;
  return (
    <div className="glass space-y-3 p-5">
      <h3 className="font-bold text-white">API simulator</h3>
      <input value={prompt} aria-label="Prompt" onChange={(e) => { setPrompt(e.target.value); reset(); }}
        className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2" />
      <button onClick={start} disabled={!prompt.trim()} className="chip chip-on">Send request</button>
      <div className="grid grid-cols-4 gap-2 text-center text-xs">
        {['Request', 'API bridge', 'AI brain', '200 OK'].map((name, i) => (
          <div key={name} className={`rounded-lg border p-2 ${step === i + 1 ? 'animate-pulse border-cyan-400 text-cyan-200' : step > i + 1 ? 'border-indigo-400' : 'border-white/10'}`}>{name}</div>
        ))}
      </div>
      {body({ model: 'demo-model', max_tokens: 100, messages: [{ role: 'user', content: prompt }] })}
      {step === 4 && body({ status: 200, reply: `Simulated answer to: ${prompt}`, usage: { input_tokens_estimate: Math.ceil(prompt.length / 4) } })}
    </div>
  );
}
