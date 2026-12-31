import { Component, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import BlenderModelSlot from '../components/common/BlenderModelSlot';
import AttentionBeams3D from './AttentionBeams3D';
import NeuralNet3D from './NeuralNet3D';
import RenderPipeline3D from './RenderPipeline3D';
import VectorSpace3D from './VectorSpace3D';

const LABS: Record<string, ComponentType> = { VectorSpace3D, NeuralNet3D, AttentionBeams3D, RenderPipeline3D };
const note = (text: string) => <p className="grid h-full place-items-center p-6 text-center text-sm text-slate-400">{text}</p>;
const hasWebGL = (() => {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
})();

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? note('The 3D view could not start. The lesson still works below.') : this.props.children; }
}

function normalizeModelFile(model3dSlot?: string): string {
  const rawName = (model3dSlot ?? '').trim().split(/[\\/]/).pop()?.trim() ?? '';
  if (!rawName) return '';
  return /\.glb$/i.test(rawName) ? rawName : `${rawName}.glb`;
}

export default function Scene3DSwitcher({ widgetName, model3dSlot }: { widgetName?: string | null; model3dSlot?: string }) {
  const Lab = widgetName && Object.prototype.hasOwnProperty.call(LABS, widgetName) ? LABS[widgetName] : undefined;
  const [view, setView] = useState<'lab' | 'glb'>(Lab ? 'lab' : 'glb');
  const file = normalizeModelFile(model3dSlot);

  useEffect(() => {
    if (!Lab && view === 'lab') setView('glb');
  }, [Lab, view]);

  return (
    <div className="glass relative isolate h-[460px] overflow-hidden">
      <div className="absolute right-2 top-2 z-20 flex rounded-full border border-white/10 bg-slate-950/90 p-0.5">
        {(['lab', 'glb'] as const).map((v) => (
          <button key={v} disabled={v === 'lab' && !Lab} aria-pressed={view === v} onClick={() => setView(v)}
            className={`rounded-full px-3 py-1 text-xs disabled:opacity-40 ${view === v ? 'bg-cyan-400/20 text-cyan-200' : 'text-slate-400'}`}>
            {v === 'lab' ? 'Interactive 3D Lab' : 'Blender .glb Slot'}
          </button>
        ))}
      </div>
      {!hasWebGL ? note('This device does not support WebGL 2, so 3D is switched off.') : (
        <Boundary key={`${view}-${file}`}>
          <Suspense fallback={note('Loading 3D…')}>
            {view === 'lab' && Lab
              ? <Lab />
              : file
                ? <div className="p-2 pt-12"><BlenderModelSlot key={file} file={file} /></div>
                : note('No 3D model is assigned to this track.')}
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
