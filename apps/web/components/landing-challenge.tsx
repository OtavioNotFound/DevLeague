'use client';

import { ArrowRight, Check, Play, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export function LandingChallenge() {
  const [input, setInput] = useState('1 2 3 4 5');
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState('');
  function run() {
    const values = input.trim().split(/[\s,]+/).filter(Boolean);
    if (!values.length || values.some((value) => !/^-?\d+$/.test(value))) { setError('Use números inteiros separados por espaço.'); setOutput(null); return; }
    setError(''); setOutput(values.reverse().join(' '));
  }
  return <div className="landing-challenge" data-ui>
    <div className="challenge-brief"><div className="challenge-brief-top"><span>Um aquecimento?</span><span className="difficulty easy">Fácil</span></div><h2>Eco do Array</h2><p>Uma sequência entra.<br />A ordem inversa sai.</p><label htmlFor="challenge-input">Sua sequência</label><input id="challenge-input" value={input} maxLength={100} onChange={(event) => { setInput(event.target.value); setOutput(null); setError(''); }} onKeyDown={(event) => { if (event.key === 'Enter') run(); }} aria-describedby="challenge-hint" /><small id="challenge-hint">Edite os números e veja a saída do exemplo.</small><button type="button" className="button secondary" onClick={run}><Play size={16} /> Ver saída</button></div>
    <div className="challenge-code"><div className="challenge-code-head"><span>Uma possível solução</span><span>Python</span></div><pre><code><span className="code-comment"># Cada ideia começa por uma linha.</span>{'\n\n'}<span className="code-keyword">def</span> inverter(valores):{'\n'}{'    '}<span className="code-keyword">return</span> valores[::-1]{'\n\n'}valores = [<span className="code-number">1, 2, 3, 4, 5</span>]{'\n'}print(*inverter(valores))</code></pre><div className="challenge-output" aria-live="polite"><span>{error ? 'Confira a entrada' : output !== null ? 'Saída do exemplo' : 'Seu próximo passo'}</span>{error ? <p className="challenge-error">{error}</p> : output !== null ? <><strong><Check size={18} />{output}</strong><button className="quiet-link" type="button" onClick={() => { setOutput(null); setInput('1 2 3 4 5'); }}><RotateCcw size={14} /> Recomeçar</button></> : <Link className="quiet-link" href="/demo">Escrever sua própria solução <ArrowRight size={16} /></Link>}</div></div>
  </div>;
}
