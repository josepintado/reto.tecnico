import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const DEFAULT_INPUT = JSON.stringify(
  {
    accidentLocation: 'San Isidro',
    depots: ['Miraflores', 'Ate'],
    graph: {
      Miraflores: { 'San Isidro': 7, Barranco: 3 },
      'San Isidro': { Miraflores: 7, Lince: 4 },
      Barranco: { Miraflores: 3, Surco: 5 },
      Lince: { 'San Isidro': 4, Surco: 6 },
      Surco: { Barranco: 5, Lince: 6, Ate: 10 },
      Ate: { Surco: 10 },
    },
  },
  null,
  2
);

export default function App() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('interseguro2026');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputJson, setInputJson] = useState(DEFAULT_INPUT);
  const [outputJson, setOutputJson] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorLine, setErrorLine] = useState<number | null>(null);

  const getJsonErrorLine = (text: string, errMsg: string): { line: number | null; detail: string } => {
    const lineColMatch = errMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
    if (lineColMatch) {
      const line = Number(lineColMatch[1]);
      const lineText = text.split('\n')[line - 1]?.trim() || '';
      return {
        line,
        detail: `Error de sintaxis en la línea ${line}, columna ${lineColMatch[2]}: ${errMsg}${lineText ? ` → "${lineText}"` : ''}`,
      };
    }
    const posMatch = errMsg.match(/position\s+(\d+)/i);
    if (posMatch) {
      const pos = Number(posMatch[1]);
      const lines = text.slice(0, pos).split('\n');
      const line = lines.length;
      const col = lines[lines.length - 1].length + 1;
      const lineText = text.split('\n')[line - 1]?.trim() || '';
      return {
        line,
        detail: `Error de sintaxis en la línea ${line}, columna ${col}: ${errMsg}${lineText ? ` → "${lineText}"` : ''}`,
      };
    }
    return { line: null, detail: `Error de sintaxis JSON: ${errMsg}` };
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al iniciar sesión');
      setIsAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/v1/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    setIsAuthenticated(false);
    setOutputJson('');
    setError('');
    window.location.href = '/';
  };

  const handleCalculate = async () => {
    setError('');
    setErrorLine(null);
    setOutputJson('');
    setLoading(true);
    try {
      let parsed: unknown;
      try {
        parsed = JSON.parse(inputJson);
      } catch (syntaxErr) {
        const msg = syntaxErr instanceof Error ? syntaxErr.message : 'JSON inválido';
        const { line, detail } = getJsonErrorLine(inputJson, msg);
        setErrorLine(line);
        throw new Error(detail);
      }

      const res = await fetch(`${API_URL}/api/v1/routes/optimal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error HTTP ${res.status}`);
      setOutputJson(JSON.stringify(data, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JSON inválido o error de red');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!outputJson) return;
    navigator.clipboard.writeText(outputJson);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result;
      if (typeof content === 'string') {
        setInputJson(content);
        setError('');
        setErrorLine(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          <div className="mb-6 text-center">
            <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wide text-indigo-700 bg-indigo-50 rounded-full mb-2">
              Atención de Siniestros
            </span>
            <h1 className="text-2xl font-bold text-slate-900">Rutas Óptimas (Grúas)</h1>
            <p className="text-sm text-slate-500 mt-1">Ingresa tus credenciales para continuar</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Usuario</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-lg shadow-sm transition-colors"
            >
              {loading ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            Autenticación segura mediante JWT en cookie <code className="text-slate-600">HttpOnly</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
            RO
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">Servicio de Rutas Óptimas</h1>
            <p className="text-xs text-slate-500">API v1 (Golang + Dijkstra) · Asignación de Grúas</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
            Sesión: {username} (HttpOnly)
          </span>
          <button
            onClick={handleLogout}
            className="text-sm px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-6">
        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 font-bold ml-4">
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-800">Grafo y Siniestro (Entrada JSON)</h2>
              <div className="flex items-center gap-3">
                <label className="text-xs px-2.5 py-1 rounded bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer font-medium transition-colors">
                  Subir archivo
                  <input type="file" accept=".json,.txt" onChange={handleFileUpload} className="hidden" />
                </label>
                <button
                  onClick={() => {
                    setInputJson(DEFAULT_INPUT);
                    setError('');
                    setErrorLine(null);
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Restaurar ejemplo
                </button>
              </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
              <div className="py-4 px-2.5 bg-slate-50 border-r border-slate-200 text-right select-none font-mono text-sm leading-6 text-slate-400">
                {inputJson.split('\n').map((_, idx) => {
                  const lineNum = idx + 1;
                  const isErr = errorLine === lineNum;
                  return (
                    <div
                      key={lineNum}
                      className={isErr ? 'bg-red-100 text-red-700 font-bold px-1 rounded' : 'px-1'}
                    >
                      {lineNum}
                    </div>
                  );
                })}
              </div>
              <textarea
                value={inputJson}
                onChange={(e) => {
                  setInputJson(e.target.value);
                  if (errorLine !== null) setErrorLine(null);
                }}
                rows={20}
                spellCheck={false}
                className="w-full flex-1 p-4 font-mono text-sm leading-6 text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={handleCalculate}
                disabled={loading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
              >
                {loading ? 'Calculando...' : 'Calcular Ruta Óptima'}
              </button>
            </div>
          </section>

          <section className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">Ruta Más Corta (Salida)</h2>
              <button
                onClick={handleCopy}
                disabled={!outputJson}
                className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 transition-colors"
              >
                {copied ? '¡Copiado!' : 'Copiar JSON'}
              </button>
            </div>

            <pre className="flex-1 p-4 font-mono text-sm text-emerald-300 overflow-auto min-h-[420px]">
              {outputJson || '// Aquí aparecerá la ruta óptima...'}
            </pre>
          </section>
        </div>
      </main>
    </div>
  );
}
