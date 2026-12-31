import type { RoadmapLesson, RoadmapTrack } from '../types/content';

const HINTS: [RegExp, string][] = [
  [/attention|transformer|prompt|llm|context/i, 'AttentionBeams3D'],
  [/embed|vector|token|\brag\b|retriev|word2vec/i, 'VectorSpace3D'],
  [/render|blender|pipeline|backend|queue|server|deploy|android|\bapis?\b|3d/i, 'RenderPipeline3D'],
  [/neural|network|train|learn|cnn|deep|dropout/i, 'NeuralNet3D'],
];
const DEFAULTS = ['NeuralNet3D', 'AttentionBeams3D', 'RenderPipeline3D', 'VectorSpace3D', 'RenderPipeline3D', 'AttentionBeams3D'];

export function pickLab(lesson?: RoadmapLesson, track?: RoadmapTrack) {
  const widget = String(lesson?.data.interactiveWidget ?? '');
  if (/^(VectorSpace3D|NeuralNet3D|AttentionBeams3D|RenderPipeline3D)$/.test(widget)) return widget;
  const about = `${widget} ${lesson?.title ?? ''}`;
  return HINTS.find(([pattern]) => pattern.test(about))?.[1] ?? track?.lab ?? DEFAULTS[(track?.order ?? 1) - 1];
}
