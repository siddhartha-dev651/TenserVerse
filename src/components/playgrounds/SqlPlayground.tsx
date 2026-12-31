import Runner, { fallback, loadScript } from './Runner';

type Db = { exec: (sql: string) => { columns: string[]; values: unknown[][] }[]; close: () => void };
type Sql = { Database: new () => Db };
const CDN = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';
let engine: Promise<Sql> | undefined;
const getSql = () => (engine ??= loadScript(`${CDN}sql-wasm.js`)
  .then(() => (window as unknown as { initSqlJs: (o: object) => Promise<Sql> }).initSqlJs({ locateFile: (f: string) => CDN + f }))
  .catch((error) => { engine = undefined; throw error; }));

export default function SqlPlayground({ code, expected, supported }: { code: string; expected: string; supported?: boolean }) {
  const run = async (source: string) => {
    if (supported === false) return fallback('This query needs a database that the browser engine lacks.', expected);
    let sql: Sql;
    try { sql = await getSql(); } catch { return fallback('SQL engine could not load (offline?).', expected); }
    const db = new sql.Database();
    try {
      const results = db.exec(source);
      if (!results.length) return <p>Done. No rows returned.</p>;
      return results.map((r, n) => (
        <table key={n} className="mb-3 w-full border-collapse text-left">
          <thead><tr>{r.columns.map((c, i) => <th key={i} className="border border-white/10 px-2 py-1 text-cyan-200">{c}</th>)}</tr></thead>
          <tbody>{r.values.map((row, y) => <tr key={y}>{row.map((cell, x) => <td key={x} className="border border-white/10 px-2 py-1">{String(cell ?? 'NULL')}</td>)}</tr>)}</tbody>
        </table>
      ));
    } catch (error) {
      return <p className="text-rose-300">{String(error)}</p>;
    } finally { db.close(); }
  };
  return <Runner label="Run SQL" initial={code} run={run} />;
}
