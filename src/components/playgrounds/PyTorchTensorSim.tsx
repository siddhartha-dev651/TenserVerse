import { useState } from 'react';

export default function PyTorchTensorSim() {
  const [v, setV] = useState({ B: 8, H: 12, T: 128, d_head: 64, r: 8, matrices: 48 });
  const d = v.H * v.d_head;
  const full = v.matrices * d * d;
  const lora = v.matrices * 2 * d * v.r;
  const mib = (count: number) => ((count * 4) / 2 ** 20).toFixed(2);
  return (
    <div className="glass space-y-3 p-4 text-sm">
      <h4 className="font-bold text-white">Tensor shape and LoRA calculator</h4>
      <div className="grid grid-cols-3 gap-2">
        {(Object.keys(v) as (keyof typeof v)[]).map((key) => (
          <label key={key}>{key === 'matrices' ? 'd×d matrices' : key}
            <input type="number" min={1} value={v[key]} onChange={(e) => setV({ ...v, [key]: Math.max(1, Math.floor(Number(e.target.value)) || 1) })}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1" />
          </label>
        ))}
      </div>
      <p className="text-cyan-200">Q, K, V: ({v.B}, {v.H}, {v.T}, {v.d_head}) = {mib(v.B * v.H * v.T * v.d_head)} MiB each (float32)</p>
      <p>Attention scores: ({v.B}, {v.H}, {v.T}, {v.T}) = {mib(v.B * v.H * v.T * v.T)} MiB</p>
      <p>Merged output: ({v.B}, {v.T}, {d})</p>
      <p>LoRA per matrix: A is ({v.r}, {d}), B is ({d}, {v.r})</p>
      <p className="text-orange-300">Trainable: {lora.toLocaleString()} with LoRA vs {full.toLocaleString()} full ({((lora / full) * 100).toFixed(2)}%)</p>
    </div>
  );
}
