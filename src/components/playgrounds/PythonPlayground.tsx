import Runner, { fallback, loadScript } from './Runner';

type Stream = { batched: (line: string) => void };
type Py = {
  setStdout: (s: Stream) => void; setStderr: (s: Stream) => void; toPy: (o: object) => unknown;
  loadPackagesFromImports: (code: string) => Promise<unknown>;
  runPythonAsync: (code: string, options: { globals: unknown }) => Promise<unknown>;
};
const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/';
let runtime: Promise<Py> | undefined;
const getPython = () => (runtime ??= loadScript(`${CDN}pyodide.js`)
  .then(() => (window as unknown as { loadPyodide: (o: object) => Promise<Py> }).loadPyodide({ indexURL: CDN }))
  .catch((error) => { runtime = undefined; throw error; }));

export default function PythonPlayground({ code, expected, supported }: { code: string; expected: string; supported?: boolean }) {
  const run = async (source: string) => {
    if (supported === false) return fallback('This example cannot run in the browser.', expected);
    let py: Py;
    try { py = await getPython(); } catch { return fallback('Python could not load (offline?).', expected); }
    let output = '';
    const stream = { batched: (line: string) => { output += `${line}\n`; } };
    try {
      py.setStdout(stream);
      py.setStderr(stream);
      await py.loadPackagesFromImports(source);
      await py.runPythonAsync(source, { globals: py.toPy({ __name__: '__main__' }) });
    } catch (error) { output += String(error); }
    return <pre>{output || '(no output)'}</pre>;
  };
  return <Runner label="Run Python" initial={code} run={run} />;
}
