import { useState, useEffect, useCallback, useRef } from 'react';

// ======================== DADOS ========================

const TEMAS = [
  { id: 'numeros', nome: 'Números', desc: 'Par, ímpar, sucessor, antecessor', icon: '🔢', cor1: '#60a5fa', cor2: '#2563eb' },
  { id: 'operacoes', nome: 'Operações', desc: 'Soma, subtração, multiplicação, divisão', icon: '➕', cor1: '#818cf8', cor2: '#7c3aed' },
  { id: 'tabuada', nome: 'Tabuada', desc: 'Treine toda a tabuada do 1 ao 10', icon: '✖️', cor1: '#34d399', cor2: '#14b8a6' },
  { id: 'fracao', nome: 'Frações', desc: 'Representação e operações', icon: '🍕', cor1: '#c084fc', cor2: '#9333ea' },
  { id: 'decimal', nome: 'Decimais', desc: 'Números decimais e conversões', icon: '🔣', cor1: '#2dd4bf', cor2: '#3b82f6' },
  { id: 'porcentagem', nome: 'Porcentagem', desc: 'Cálculos de porcentagem', icon: '💯', cor1: '#22c55e', cor2: '#84cc16' },
  { id: 'potencia', nome: 'Potências', desc: 'Potências e raízes quadradas', icon: '⚡', cor1: '#fb923c', cor2: '#ef4444' },
  { id: 'medidas', nome: 'Medidas', desc: 'Comprimento, massa, tempo', icon: '📏', cor1: '#facc15', cor2: '#f97316' },
  { id: 'geometria', nome: 'Geometria', desc: 'Formas, área, perímetro', icon: '📐', cor1: '#3b82f6', cor2: '#4f46e5' },
  { id: 'logica', nome: 'Lógica', desc: 'Sequências e problemas', icon: '🧩', cor1: '#f472b6', cor2: '#e11d48' },
];

const CONQUISTAS = [
  { id: 'primeiro_quiz', nome: 'Primeiro Passo', desc: 'Complete seu primeiro quiz', icon: '🎯', condicao: (j) => j.totalJogos >= 1 },
  { id: 'dez_jogos', nome: 'Dedicado', desc: 'Complete 10 quizzes', icon: '🔥', condicao: (j) => j.totalJogos >= 10 },
  { id: 'cinquenta_jogos', nome: 'Veterano', desc: 'Complete 50 quizzes', icon: '🏅', condicao: (j) => j.totalJogos >= 50 },
  { id: 'cem_acertos', nome: 'Centenário', desc: 'Acerte 100 questões', icon: '💯', condicao: (j) => j.totalAcertos >= 100 },
  { id: 'streak_5', nome: 'Em Chamas', desc: 'Acerte 5 seguidas', icon: '🔥', condicao: (j) => j.maiorStreak >= 5 },
  { id: 'streak_10', nome: 'Imparável', desc: 'Acerte 10 seguidas', icon: '⚡', condicao: (j) => j.maiorStreak >= 10 },
  { id: 'streak_20', nome: 'Lendário', desc: 'Acerte 20 seguidas', icon: '👑', condicao: (j) => j.maiorStreak >= 20 },
  { id: 'perfeito', nome: 'Perfeito!', desc: 'Faça 10/10 em um quiz', icon: '⭐', condicao: (j) => j.quizPerfeitos >= 1 },
  { id: 'cinco_perfeitos', nome: 'Gênio', desc: 'Faça 5 quizzes perfeitos', icon: '🧠', condicao: (j) => j.quizPerfeitos >= 5 },
  { id: 'todos_temas', nome: 'Explorador', desc: 'Jogue todos os 10 temas', icon: '🗺️', condicao: (j) => (j.temasJogados?.length || 0) >= 10 },
  { id: 'nivel_5', nome: 'Nível 5', desc: 'Alcance o nível 5', icon: '🌟', condicao: (j) => j.nivel >= 5 },
  { id: 'nivel_10', nome: 'Mestre', desc: 'Alcance o nível 10', icon: '🏆', condicao: (j) => j.nivel >= 10 },
];

const CONFIG_INICIAL = {
  tempoLimite: 30,
  tempoHabilitado: true,
  somHabilitado: true,
  vibracaoHabilitada: true,
  mostrarProgresso: true,
  questoesPorQuiz: 10,
  autoProxima: true,
};

const TEMPOS_PRESET = [
  { valor: 10, label: '10s', desc: 'Relâmpago', icon: '⚡', cor: '#ef4444' },
  { valor: 15, label: '15s', desc: 'Rápido', icon: '🏃', cor: '#f97316' },
  { valor: 20, label: '20s', desc: 'Ágil', icon: '🐇', cor: '#f59e0b' },
  { valor: 30, label: '30s', desc: 'Normal', icon: '⏱️', cor: '#3b82f6' },
  { valor: 45, label: '45s', desc: 'Tranquilo', icon: '🐢', cor: '#8b5cf6' },
  { valor: 60, label: '60s', desc: 'Relaxado', icon: '🧘', cor: '#10b981' },
  { valor: 90, label: '90s', desc: 'Sem pressa', icon: '☕', cor: '#14b8a6' },
  { valor: 0, label: '∞', desc: 'Sem limite', icon: '♾️', cor: '#6b7280' },
];

const JOGADOR_INICIAL = {
  nome: '',
  avatar: '🧒',
  nivel: 1,
  xp: 0,
  xpTotal: 0,
  totalJogos: 0,
  totalAcertos: 0,
  totalErros: 0,
  maiorStreak: 0,
  quizPerfeitos: 0,
  conquistasDesbloqueadas: [],
  temasJogados: [],
  dificuldade: 'facil',
  historicoSemanal: {},
  estatisticasPorTema: {},
  config: { ...CONFIG_INICIAL },
};

const AVATARES = ['🧒','👦','👧','🧒🏽','👦🏿','👧🏻','🦸','🧙','🐱','🐶','🦊','🐼','🦁','🐸','🤖','👽'];

// ======================== UTILITÁRIOS ========================

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function calcXpParaNivel(nivel) {
  return nivel * 100;
}

function salvarJogador(jogador) {
  try { localStorage.setItem('jogador_mat', JSON.stringify(jogador)); } catch (e) { console.error(e); }
}

function carregarJogador() {
  try {
    const saved = localStorage.getItem('jogador_mat');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...JOGADOR_INICIAL,
        ...parsed,
        config: { ...CONFIG_INICIAL, ...(parsed.config || {}) },
      };
    }
  } catch (e) { console.error(e); }
  return null;
}

// ======================== GERADOR DE QUESTÕES ========================

function gerarQuestao(temaId, dificuldade) {
  const diff = dificuldade || 'facil';
  let max;
  switch (diff) {
    case 'facil': max = 10; break;
    case 'medio': max = 50; break;
    case 'dificil': max = 100; break;
    default: max = 10;
  }

  let pergunta, resposta, opcoes;

  switch (temaId) {
    case 'numeros': {
      const tipo = rand(0, 4);
      if (tipo === 0) {
        const a = rand(1, max);
        pergunta = `${a} é par ou ímpar?`;
        resposta = a % 2 === 0 ? 'Par' : 'Ímpar';
        opcoes = ['Par', 'Ímpar'];
        return { pergunta, resposta, opcoes: opcoes.sort(() => Math.random() - 0.5) };
      } else if (tipo === 1) {
        const a = rand(1, max);
        pergunta = `Qual é o sucessor de ${a}?`;
        resposta = a + 1;
      } else if (tipo === 2) {
        const a = rand(2, max);
        pergunta = `Qual é o antecessor de ${a}?`;
        resposta = a - 1;
      } else if (tipo === 3) {
        const nums = Array.from({ length: 4 }, () => rand(1, max));
        const maior = Math.max(...nums);
        pergunta = `Qual é o MAIOR: ${nums.join(', ')}?`;
        resposta = maior;
        opcoes = [...new Set(nums)];
        while (opcoes.length < 4) opcoes.push(rand(1, max));
        opcoes = [...new Set(opcoes)].slice(0, 4);
        return { pergunta, resposta, opcoes: opcoes.sort(() => Math.random() - 0.5) };
      } else {
        const nums = Array.from({ length: 4 }, () => rand(1, max));
        const menor = Math.min(...nums);
        pergunta = `Qual é o MENOR: ${nums.join(', ')}?`;
        resposta = menor;
        opcoes = [...new Set(nums)];
        while (opcoes.length < 4) opcoes.push(rand(1, max));
        opcoes = [...new Set(opcoes)].slice(0, 4);
        return { pergunta, resposta, opcoes: opcoes.sort(() => Math.random() - 0.5) };
      }
      break;
    }
    case 'operacoes': {
      const op = rand(0, 3);
      if (op === 0) { const a = rand(1, max), b = rand(1, max); pergunta = `${a} + ${b} = ?`; resposta = a + b; }
      else if (op === 1) { const a = rand(1, max), b = rand(1, a); pergunta = `${a} - ${b} = ?`; resposta = a - b; }
      else if (op === 2) { const a = rand(1, Math.min(max, 12)), b = rand(1, Math.min(max, 12)); pergunta = `${a} × ${b} = ?`; resposta = a * b; }
      else { const b = rand(1, Math.min(max, 12)); const r = rand(1, Math.min(max, 12)); pergunta = `${b * r} ÷ ${b} = ?`; resposta = r; }
      break;
    }
    case 'tabuada': { const a = rand(1, 10), b = rand(1, 10); pergunta = `${a} × ${b} = ?`; resposta = a * b; break; }
    case 'fracao': {
      const den = rand(2, 10), n1 = rand(1, den - 1), n2 = rand(1, den - 1);
      if (rand(0, 1) === 0) { resposta = n1 + n2; pergunta = `${n1}/${den} + ${n2}/${den} = ?/${den}\nQual o numerador?`; }
      else { const M = Math.max(n1, n2), m = Math.min(n1, n2); resposta = M - m; pergunta = `${M}/${den} - ${m}/${den} = ?/${den}\nQual o numerador?`; }
      break;
    }
    case 'decimal': {
      const a = rand(1, 50), b = rand(1, 50);
      if (rand(0, 1) === 0) { resposta = parseFloat(((a + b) / 10).toFixed(1)); pergunta = `${(a / 10).toFixed(1)} + ${(b / 10).toFixed(1)} = ?`; }
      else { const M = Math.max(a, b), m = Math.min(a, b); resposta = parseFloat(((M - m) / 10).toFixed(1)); pergunta = `${(M / 10).toFixed(1)} - ${(m / 10).toFixed(1)} = ?`; }
      break;
    }
    case 'porcentagem': {
      const porcs = [10, 20, 25, 50, 75]; const p = porcs[rand(0, porcs.length - 1)]; const v = rand(2, 20) * 10;
      resposta = (p / 100) * v; pergunta = `${p}% de ${v} = ?`; break;
    }
    case 'potencia': {
      if (rand(0, 1) === 0) { const a = rand(1, 10), b = rand(2, 3); resposta = Math.pow(a, b); pergunta = b === 2 ? `${a}² = ?` : `${a}³ = ?`; }
      else { const raizes = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100]; const a = raizes[rand(0, raizes.length - 1)]; resposta = Math.sqrt(a); pergunta = `√${a} = ?`; }
      break;
    }
    case 'medidas': {
      const t = rand(0, 3);
      if (t === 0) { const a = rand(1, 10); resposta = a * 100; pergunta = `${a} metro(s) = ? cm`; }
      else if (t === 1) { const a = rand(1, 10); resposta = a * 1000; pergunta = `${a} kg = ? gramas`; }
      else if (t === 2) { const a = rand(1, 5); resposta = a * 60; pergunta = `${a} hora(s) = ? minutos`; }
      else { const a = rand(1, 10); resposta = a * 1000; pergunta = `${a} km = ? metros`; }
      break;
    }
    case 'geometria': {
      const t = rand(0, 4);
      if (t === 0) { const a = rand(2, 15); resposta = a * a; pergunta = `Área do quadrado lado ${a}?`; }
      else if (t === 1) { const a = rand(2, 12), b = rand(2, 12); resposta = a * b; pergunta = `Área do retângulo ${a} × ${b}?`; }
      else if (t === 2) { const a = rand(2, 20); resposta = a * 4; pergunta = `Perímetro do quadrado lado ${a}?`; }
      else if (t === 3) { const a = rand(2, 10), b = rand(2, 10); resposta = (a + b) * 2; pergunta = `Perímetro retângulo ${a} × ${b}?`; }
      else { const a = rand(2, 10), b = rand(2, 10); resposta = (a * b) / 2; pergunta = `Área triângulo base ${a}, altura ${b}?`; }
      break;
    }
    case 'logica': {
      const t = rand(0, 3);
      if (t === 0) { const i = rand(1, 10), p = rand(2, 5); const s = Array.from({ length: 4 }, (_, x) => i + p * x); resposta = i + p * 4; pergunta = `Próximo: ${s.join(', ')}, ?`; }
      else if (t === 1) { const a = rand(2, 50); resposta = a * 2; pergunta = `O dobro de ${a}?`; }
      else if (t === 2) { const a = rand(1, 50) * 2; resposta = a / 2; pergunta = `A metade de ${a}?`; }
      else { const a = rand(2, 30); resposta = a * 3; pergunta = `O triplo de ${a}?`; }
      break;
    }
    default: { const a = rand(1, 10), b = rand(1, 10); pergunta = `${a} + ${b} = ?`; resposta = a + b; }
  }

  const respostaNum = Number(resposta);
  if (!opcoes) {
    const s = new Set([respostaNum]);
    let t = 0;
    while (s.size < 4 && t < 100) {
      t++;
      const range = Math.max(3, Math.abs(Math.floor(respostaNum * 0.3)));
      const f = respostaNum + rand(-range, range);
      if (f !== respostaNum && f >= 0) s.add(f);
    }
    while (s.size < 4) s.add(respostaNum + s.size * 2 + 1);
    opcoes = Array.from(s).sort(() => Math.random() - 0.5);
  }
  return { pergunta, resposta: typeof resposta === 'string' ? resposta : respostaNum, opcoes };
}

// ======================== CSS ========================

const styles = `
  @keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes shake { 0%,100% { transform:translateX(0); } 25% { transform:translateX(-8px); } 75% { transform:translateX(8px); } }
  @keyframes slideUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100% { transform:scale(1); } 50% { transform:scale(1.05); } }
  @keyframes pop { 0% { transform:scale(0.8); opacity:0; } 50% { transform:scale(1.1); } 100% { transform:scale(1); opacity:1; } }
  @keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(59,130,246,0.3); } 50% { box-shadow: 0 0 20px rgba(59,130,246,0.6); } }
  @keyframes timerPulse { 0%,100% { transform:scale(1); } 50% { transform:scale(1.15); } }
  .fade-in { animation: fadeIn 0.4s ease-out; }
  .shake { animation: shake 0.4s ease-in-out; }
  .slide-up { animation: slideUp 0.5s ease-out; }
  .pulse-anim { animation: pulse 2s infinite; }
  .pop { animation: pop 0.3s ease-out; }
  .glow { animation: glow 2s infinite; }
  .timer-pulse { animation: timerPulse 1s infinite; }
  .tema-card:hover { transform: translateY(-4px) scale(1.02); }
  .tema-card:active { transform: scale(0.97); }
  .overlay { position:fixed; inset:0; z-index:100; background:rgba(0,0,0,0.6); backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; }

  input[type="range"] { -webkit-appearance: none; appearance: none; width: 100%; height: 8px; border-radius: 4px; outline: none; cursor: pointer; }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none; appearance: none; width: 28px; height: 28px; border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6); border: 3px solid #fff;
    box-shadow: 0 2px 8px rgba(59,130,246,0.4); cursor: pointer; margin-top: -2px;
  }
  input[type="range"]::-moz-range-thumb {
    width: 28px; height: 28px; border-radius: 50%;
    background: linear-gradient(135deg, #3b82f6, #8b5cf6); border: 3px solid #fff;
    box-shadow: 0 2px 8px rgba(59,130,246,0.4); cursor: pointer;
  }
`;

// ======================== COMPONENTES ========================

// --- BOAS VINDAS ---
function TelaBoasVindas({ onConfirmar }) {
  const [nome, setNome] = useState('');
  const [avatar, setAvatar] = useState('🧒');
  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:24 }}>
      <div className="slide-up" style={{ background:'#1e293b', borderRadius:24, padding:32, maxWidth:420, width:'100%', boxShadow:'0 25px 50px rgba(0,0,0,0.4)' }}>
        <div style={{ textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:56, marginBottom:8 }}>🎓</div>
          <h1 style={{ fontSize:28, fontWeight:800, background:'linear-gradient(90deg,#60a5fa,#a78bfa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>MatemáticaKids</h1>
          <p style={{ color:'#94a3b8', marginTop:4 }}>Aprenda brincando! 🚀</p>
        </div>
        <div style={{ marginBottom:16 }}>
          <label style={{ display:'block', color:'#cbd5e1', fontSize:14, fontWeight:600, marginBottom:6 }}>Seu nome:</label>
          <input type="text" value={nome} onChange={(e)=>setNome(e.target.value)} placeholder="Digite seu nome..." maxLength={20}
            style={{ width:'100%', padding:'12px 16px', borderRadius:12, border:'2px solid #334155', background:'#0f172a', color:'#fff', fontSize:16, outline:'none', boxSizing:'border-box' }}
            onFocus={(e)=>e.target.style.borderColor='#3b82f6'} onBlur={(e)=>e.target.style.borderColor='#334155'} />
        </div>
        <div style={{ marginBottom:24 }}>
          <label style={{ display:'block', color:'#cbd5e1', fontSize:14, fontWeight:600, marginBottom:6 }}>Escolha seu avatar:</label>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(8, 1fr)', gap:6 }}>
            {AVATARES.map((av)=>(
              <button key={av} onClick={()=>setAvatar(av)} style={{ fontSize:24, padding:6, borderRadius:10, border:'none', cursor:'pointer', transition:'all 0.2s', background:avatar===av?'#3b82f6':'#334155', transform:avatar===av?'scale(1.15)':'scale(1)' }}>{av}</button>
            ))}
          </div>
        </div>
        <button onClick={()=>nome.trim()&&onConfirmar(nome.trim(),avatar)} disabled={!nome.trim()}
          style={{ width:'100%', padding:'14px 0', borderRadius:14, border:'none', fontSize:18, fontWeight:700, cursor:nome.trim()?'pointer':'not-allowed', color:'#fff', background:nome.trim()?'linear-gradient(135deg,#3b82f6,#8b5cf6)':'#475569', opacity:nome.trim()?1:0.5 }}>
          🚀 Começar!
        </button>
      </div>
    </div>
  );
}

// --- HEADER ---
function Header({ jogador, darkMode, setDarkMode, onMenu }) {
  const xpNeed = calcXpParaNivel(jogador.nivel);
  const prog = Math.min((jogador.xp / xpNeed) * 100, 100);
  return (
    <header style={{ position:'sticky', top:0, zIndex:50, background:darkMode?'rgba(15,23,42,0.95)':'rgba(255,255,255,0.95)', backdropFilter:'blur(12px)', borderBottom:`1px solid ${darkMode?'#1e293b':'#e2e8f0'}`, padding:'10px 16px' }}>
      <div style={{ maxWidth:600, margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <button onClick={onMenu} style={{ background:darkMode?'#1e293b':'#f1f5f9', border:'none', borderRadius:10, padding:'8px 10px', fontSize:18, cursor:'pointer', color:darkMode?'#fff':'#334155' }}>☰</button>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:28 }}>{jogador.avatar}</span>
            <div>
              <p style={{ color:darkMode?'#fff':'#1e293b', fontWeight:700, fontSize:14, margin:0 }}>{jogador.nome}</p>
              <p style={{ color:'#3b82f6', fontWeight:600, fontSize:12, margin:0 }}>Nível {jogador.nivel}</p>
            </div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ textAlign:'right' }}>
            <p style={{ color:darkMode?'#94a3b8':'#64748b', fontSize:11, margin:0, fontWeight:600 }}>XP</p>
            <div style={{ width:80, height:6, background:darkMode?'#334155':'#e2e8f0', borderRadius:3, overflow:'hidden' }}>
              <div style={{ height:'100%', borderRadius:3, transition:'width 0.5s', width:`${prog}%`, background:'linear-gradient(90deg,#3b82f6,#8b5cf6)' }} />
            </div>
            <p style={{ color:darkMode?'#64748b':'#94a3b8', fontSize:10, margin:0 }}>{jogador.xp}/{xpNeed}</p>
          </div>
          <button onClick={()=>setDarkMode(!darkMode)} style={{ background:darkMode?'#1e293b':'#f1f5f9', border:'none', borderRadius:10, padding:8, fontSize:20, cursor:'pointer' }}>{darkMode?'☀️':'🌙'}</button>
        </div>
      </div>
    </header>
  );
}

// --- MENU LATERAL ---
function MenuLateral({ open, onClose, jogador, setTela, darkMode }) {
  if (!open) return null;
  const handleReset = () => { if(window.confirm('Tem certeza? Todo progresso será perdido!')){ localStorage.removeItem('jogador_mat'); window.location.reload(); } };
  const handleSalvar = () => { salvarJogador(jogador); alert('✅ Progresso salvo!'); };
  const items = [
    { icon:'🏠', label:'Início', acao:()=>{setTela('menu');onClose();} },
    { icon:'⚙️', label:'Configurações', acao:()=>{setTela('config');onClose();} },
    { icon:'📊', label:'Estatísticas', acao:()=>{setTela('estatisticas');onClose();} },
    { icon:'🏆', label:'Conquistas', acao:()=>{setTela('conquistas');onClose();} },
    { icon:'💾', label:'Salvar Progresso', acao:handleSalvar },
    { icon:'🔄', label:'Resetar Tudo', acao:handleReset, danger:true },
  ];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="slide-up" onClick={(e)=>e.stopPropagation()} style={{ background:darkMode?'#1e293b':'#fff', borderRadius:20, padding:24, maxWidth:320, width:'90%' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <h3 style={{ color:darkMode?'#fff':'#1e293b', margin:0, fontSize:20, fontWeight:800 }}>⚙️ Menu</h3>
          <button onClick={onClose} style={{ background:darkMode?'#334155':'#f1f5f9', border:'none', borderRadius:10, padding:'6px 12px', fontSize:16, cursor:'pointer', color:darkMode?'#fff':'#334155' }}>✕</button>
        </div>
        <div style={{ background:darkMode?'#0f172a':'#f8fafc', borderRadius:14, padding:16, marginBottom:16, display:'flex', alignItems:'center', gap:12 }}>
          <span style={{ fontSize:40 }}>{jogador.avatar}</span>
          <div>
            <p style={{ color:darkMode?'#fff':'#1e293b', fontWeight:700, margin:0 }}>{jogador.nome}</p>
            <p style={{ color:'#3b82f6', fontSize:13, margin:0 }}>Nível {jogador.nivel} • {jogador.xpTotal} XP</p>
          </div>
        </div>
        {items.map((item,i)=>(
          <button key={i} onClick={item.acao} style={{ width:'100%', padding:'12px 16px', marginBottom:8, borderRadius:12, border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:12, fontSize:15, fontWeight:600, transition:'all 0.2s', background:item.danger?darkMode?'#7f1d1d':'#fef2f2':darkMode?'#334155':'#f1f5f9', color:item.danger?'#ef4444':darkMode?'#e2e8f0':'#334155' }}>
            <span style={{ fontSize:20 }}>{item.icon}</span>{item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- PAUSA ---
function TelaPausa({ open, onContinuar, onSair, tema, darkMode, questaoAtual, total }) {
  if (!open) return null;
  return (
    <div className="overlay">
      <div className="pop" style={{ background:darkMode?'#1e293b':'#fff', borderRadius:24, padding:32, maxWidth:340, width:'90%', textAlign:'center' }}>
        <div style={{ fontSize:48, marginBottom:12 }}>⏸️</div>
        <h2 style={{ color:darkMode?'#fff':'#1e293b', margin:'0 0 4px', fontSize:22, fontWeight:800 }}>Jogo Pausado</h2>
        <p style={{ color:'#94a3b8', margin:'0 0 8px', fontSize:14 }}>{tema?.icon} {tema?.nome}</p>
        <p style={{ color:'#64748b', margin:'0 0 24px', fontSize:13 }}>Questão {questaoAtual+1}/{total}</p>
        <button onClick={onContinuar} style={{ width:'100%', padding:14, borderRadius:14, border:'none', background:'linear-gradient(135deg,#3b82f6,#8b5cf6)', color:'#fff', fontSize:16, fontWeight:700, cursor:'pointer', marginBottom:10 }}>▶️ Continuar</button>
        <button onClick={onSair} style={{ width:'100%', padding:14, borderRadius:14, border:'none', background:darkMode?'#334155':'#f1f5f9', color:darkMode?'#e2e8f0':'#64748b', fontSize:16, fontWeight:600, cursor:'pointer' }}>🏠 Salvar e Sair</button>
      </div>
    </div>
  );
}

// ====================================================================
// ==================== ⚙️ TELA DE CONFIGURAÇÕES ====================
// ====================================================================

function TelaConfiguracoes({ jogador, setJogador, darkMode, setTela }) {
  const config = jogador.config || CONFIG_INICIAL;

  const updateConfig = (campo, valor) => {
    const novaConfig = { ...config, [campo]: valor };
    const novo = { ...jogador, config: novaConfig };
    setJogador(novo);
    salvarJogador(novo);
  };

  const resetConfig = () => {
    if (window.confirm('Restaurar todas as configurações para o padrão?')) {
      const novo = { ...jogador, config: { ...CONFIG_INICIAL } };
      setJogador(novo);
      salvarJogador(novo);
    }
  };

  const tempoAtual = TEMPOS_PRESET.find(t => t.valor === config.tempoLimite) || TEMPOS_PRESET[3];

  // Toggle Switch
  const Toggle = ({ value, onChange, cor }) => (
    <button onClick={() => onChange(!value)} style={{
      width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
      background: value ? (cor || 'linear-gradient(135deg, #3b82f6, #8b5cf6)') : (darkMode ? '#475569' : '#cbd5e1'),
      position: 'relative', transition: 'all 0.3s', flexShrink: 0,
      boxShadow: value ? '0 2px 8px rgba(59,130,246,0.3)' : 'none'
    }}>
      <div style={{
        width: 22, height: 22, borderRadius: '50%', background: '#fff',
        position: 'absolute', top: 3,
        left: value ? 27 : 3,
        transition: 'left 0.3s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)'
      }} />
    </button>
  );

  // Seção
  const Secao = ({ titulo, icon, children }) => (
    <div style={{
      background: darkMode ? '#1e293b' : '#fff',
      borderRadius: 18, padding: 20, marginBottom: 16,
      boxShadow: darkMode ? 'none' : '0 2px 12px rgba(0,0,0,0.06)'
    }}>
      <h3 style={{ color: darkMode ? '#fff' : '#1e293b', margin: '0 0 16px', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 20 }}>{icon}</span> {titulo}
      </h3>
      {children}
    </div>
  );

  // Linha de config
  const LinhaConfig = ({ label, desc, children }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${darkMode ? '#334155' : '#f1f5f9'}` }}>
      <div style={{ flex: 1, marginRight: 12 }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: darkMode ? '#e2e8f0' : '#334155' }}>{label}</p>
        {desc && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>{desc}</p>}
      </div>
      {children}
    </div>
  );

  return (
    <div className="fade-in" style={{ maxWidth: 500, margin: '0 auto', padding: '20px 16px', paddingBottom: 40 }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button onClick={() => setTela('menu')} style={{
          background: darkMode ? '#334155' : '#f1f5f9', border: 'none', borderRadius: 12,
          padding: '10px 14px', fontSize: 16, cursor: 'pointer', color: darkMode ? '#e2e8f0' : '#475569', fontWeight: 700
        }}>
          ← Voltar
        </button>
        <h2 style={{ color: darkMode ? '#fff' : '#1e293b', margin: 0, fontSize: 22, fontWeight: 800 }}>
          ⚙️ Configurações
        </h2>
      </div>

      {/* ====== SEÇÃO TEMPO ====== */}
      <Secao titulo="Tempo por Questão" icon="⏱️">

        {/* Toggle habilitar tempo */}
        <LinhaConfig label="Cronômetro ativo" desc="Desative para jogar sem limite de tempo">
          <Toggle value={config.tempoHabilitado} onChange={(v) => updateConfig('tempoHabilitado', v)} />
        </LinhaConfig>

        {config.tempoHabilitado && (
          <>
            {/* Display do tempo atual */}
            <div style={{ textAlign: 'center', padding: '20px 0 12px' }}>
              <div className={config.tempoLimite <= 15 ? 'timer-pulse' : ''} style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 100, height: 100, borderRadius: '50%',
                background: `linear-gradient(135deg, ${tempoAtual.cor}22, ${tempoAtual.cor}11)`,
                border: `3px solid ${tempoAtual.cor}`,
                boxShadow: `0 0 24px ${tempoAtual.cor}33`,
                marginBottom: 8
              }}>
                <div>
                  <span style={{ fontSize: 32, fontWeight: 800, color: tempoAtual.cor }}>
                    {config.tempoLimite === 0 ? '∞' : config.tempoLimite}
                  </span>
                  {config.tempoLimite > 0 && (
                    <span style={{ fontSize: 14, color: tempoAtual.cor, fontWeight: 600 }}>s</span>
                  )}
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: darkMode ? '#fff' : '#1e293b' }}>
                {tempoAtual.icon} {tempoAtual.desc}
              </p>
            </div>

            {/* Slider */}
            <div style={{ padding: '8px 0 20px' }}>
              <input
                type="range"
                min={0}
                max={7}
                step={1}
                value={TEMPOS_PRESET.findIndex(t => t.valor === config.tempoLimite)}
                onChange={(e) => {
                  const idx = parseInt(e.target.value);
                  updateConfig('tempoLimite', TEMPOS_PRESET[idx].valor);
                }}
                style={{
                  background: `linear-gradient(90deg, ${tempoAtual.cor}, ${tempoAtual.cor}66)`,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ fontSize: 10, color: '#94a3b8' }}>⚡ 10s</span>
                <span style={{ fontSize: 10, color: '#94a3b8' }}>♾️ Sem limite</span>
              </div>
            </div>

            {/* Presets rápidos */}
            <p style={{ color: darkMode ? '#94a3b8' : '#64748b', fontSize: 13, fontWeight: 600, margin: '0 0 10px' }}>
              Escolha rápida:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {TEMPOS_PRESET.map((preset) => {
                const ativo = config.tempoLimite === preset.valor;
                return (
                  <button
                    key={preset.valor}
                    onClick={() => updateConfig('tempoLimite', preset.valor)}
                    style={{
                      padding: '10px 4px', borderRadius: 12, border: 'none', cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                      transition: 'all 0.2s',
                      background: ativo ? preset.cor : darkMode ? '#0f172a' : '#f8fafc',
                      color: ativo ? '#fff' : darkMode ? '#94a3b8' : '#64748b',
                      transform: ativo ? 'scale(1.05)' : 'scale(1)',
                      boxShadow: ativo ? `0 4px 16px ${preset.cor}44` : 'none',
                      border: `2px solid ${ativo ? preset.cor : darkMode ? '#334155' : '#e2e8f0'}`,
                    }}
                  >
                    <span style={{ fontSize: 18 }}>{preset.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 800 }}>{preset.label}</span>
                    <span style={{ fontSize: 9, opacity: 0.8 }}>{preset.desc}</span>
                  </button>
                );
              })}
            </div>

            {/* Dicas */}
            <div style={{
              marginTop: 16, padding: 12, borderRadius: 12,
              background: darkMode ? '#0f172a' : '#fffbeb',
              border: `1px solid ${darkMode ? '#334155' : '#fde68a'}`,
              display: 'flex', alignItems: 'flex-start', gap: 8
            }}>
              <span style={{ fontSize: 16, flexShrink: 0 }}>💡</span>
              <p style={{ margin: 0, fontSize: 12, color: darkMode ? '#fbbf24' : '#92400e', lineHeight: 1.5 }}>
                {config.tempoLimite <= 15 && config.tempoLimite > 0
                  ? 'Tempo curto! Ótimo para treinar reflexos rápidos.'
                  : config.tempoLimite <= 30 && config.tempoLimite > 0
                  ? 'Tempo equilibrado. Ideal para a maioria dos jogadores.'
                  : config.tempoLimite > 30
                  ? 'Mais tempo para pensar. Bom para temas difíceis.'
                  : 'Sem limite de tempo. Jogue no seu ritmo! 🧘'}
              </p>
            </div>
          </>
        )}
      </Secao>

      {/* ====== SEÇÃO QUIZ ====== */}
      <Secao titulo="Quiz" icon="🎮">
        <LinhaConfig label="Questões por quiz" desc={`Cada jogo terá ${config.questoesPorQuiz} questões`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => config.questoesPorQuiz > 5 && updateConfig('questoesPorQuiz', config.questoesPorQuiz - 5)}
              disabled={config.questoesPorQuiz <= 5}
              style={{
                width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer',
                background: darkMode ? '#334155' : '#e2e8f0', color: darkMode ? '#fff' : '#334155',
                fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: config.questoesPorQuiz <= 5 ? 0.3 : 1,
              }}
            >−</button>
            <span style={{
              minWidth: 36, textAlign: 'center', fontSize: 18, fontWeight: 800,
              color: darkMode ? '#fff' : '#1e293b'
            }}>
              {config.questoesPorQuiz}
            </span>
            <button
              onClick={() => config.questoesPorQuiz < 30 && updateConfig('questoesPorQuiz', config.questoesPorQuiz + 5)}
              disabled={config.questoesPorQuiz >= 30}
              style={{
                width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer',
                background: darkMode ? '#334155' : '#e2e8f0', color: darkMode ? '#fff' : '#334155',
                fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: config.questoesPorQuiz >= 30 ? 0.3 : 1,
              }}
            >+</button>
          </div>
        </LinhaConfig>

        <LinhaConfig label="Avançar automaticamente" desc="Ir para próxima questão após responder">
          <Toggle value={config.autoProxima} onChange={(v) => updateConfig('autoProxima', v)} />
        </LinhaConfig>

        <LinhaConfig label="Mostrar progresso" desc="Exibir barra de progresso durante o quiz">
          <Toggle value={config.mostrarProgresso} onChange={(v) => updateConfig('mostrarProgresso', v)} />
        </LinhaConfig>
      </Secao>

      {/* ====== SEÇÃO ACESSIBILIDADE ====== */}
      <Secao titulo="Acessibilidade" icon="♿">
        <LinhaConfig label="Efeitos sonoros" desc="Sons ao acertar/errar questões">
          <Toggle value={config.somHabilitado} onChange={(v) => updateConfig('somHabilitado', v)} />
        </LinhaConfig>

        <LinhaConfig label="Vibração" desc="Vibrar ao acertar/errar (mobile)">
          <Toggle value={config.vibracaoHabilitada} onChange={(v) => updateConfig('vibracaoHabilitada', v)} />
        </LinhaConfig>
      </Secao>

      {/* ====== PERFIL ====== */}
      <Secao titulo="Perfil" icon="👤">
        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', color: darkMode ? '#94a3b8' : '#64748b', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Avatar</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: 6 }}>
            {AVATARES.map((av) => (
              <button key={av} onClick={() => { const n = {...jogador, avatar: av}; setJogador(n); salvarJogador(n); }}
                style={{
                  fontSize: 22, padding: 5, borderRadius: 8, border: 'none', cursor: 'pointer',
                  background: jogador.avatar === av ? '#3b82f6' : darkMode ? '#0f172a' : '#f1f5f9',
                  transform: jogador.avatar === av ? 'scale(1.15)' : 'scale(1)', transition: 'all 0.2s'
                }}>{av}</button>
            ))}
          </div>
        </div>
      </Secao>

      {/* Resumo rápido */}
      <div style={{
        background: `linear-gradient(135deg, ${darkMode ? '#1e293b' : '#eff6ff'}, ${darkMode ? '#0f172a' : '#f5f3ff'})`,
        borderRadius: 18, padding: 20, marginBottom: 16,
        border: `2px solid ${darkMode ? '#334155' : '#e2e8f0'}`
      }}>
        <h3 style={{ color: darkMode ? '#fff' : '#1e293b', margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>
          📋 Resumo das Configurações
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'Tempo', valor: config.tempoHabilitado ? (config.tempoLimite === 0 ? '∞' : `${config.tempoLimite}s`) : 'OFF', icon: '⏱️' },
            { label: 'Questões', valor: config.questoesPorQuiz, icon: '❓' },
            { label: 'Dificuldade', valor: jogador.dificuldade === 'facil' ? 'Fácil' : jogador.dificuldade === 'medio' ? 'Médio' : 'Difícil', icon: '📊' },
            { label: 'Sons', valor: config.somHabilitado ? 'ON' : 'OFF', icon: '🔊' },
          ].map((item, i) => (
            <div key={i} style={{
              padding: '10px 12px', borderRadius: 10,
              background: darkMode ? '#334155' : '#fff',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <div>
                <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{item.label}</p>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: darkMode ? '#fff' : '#1e293b' }}>{item.valor}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resetar */}
      <button onClick={resetConfig} style={{
        width: '100%', padding: 14, borderRadius: 14, border: `2px solid ${darkMode ? '#7f1d1d' : '#fecaca'}`,
        background: darkMode ? '#1c1917' : '#fef2f2', color: '#ef4444',
        fontWeight: 700, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s'
      }}>
        🔄 Restaurar Padrão
      </button>
    </div>
  );
}

// --- MENU PRINCIPAL ---
function MenuPrincipal({ setTela, setTemaAtual, darkMode, jogador, setJogador }) {
  const [dificuldade, setDificuldade] = useState(jogador.dificuldade || 'facil');
  const handleDif = (d) => { setDificuldade(d); const n={...jogador,dificuldade:d}; setJogador(n); salvarJogador(n); };
  const diffs = [
    { key:'facil', label:'😊 Fácil', cor:'#22c55e' },
    { key:'medio', label:'🤔 Médio', cor:'#f59e0b' },
    { key:'dificil', label:'🔥 Difícil', cor:'#ef4444' },
  ];
  const config = jogador.config || CONFIG_INICIAL;

  return (
    <div className="fade-in" style={{ maxWidth:500, margin:'0 auto', padding:'20px 16px' }}>
      <h2 style={{ textAlign:'center', fontSize:22, fontWeight:800, marginBottom:6, color:darkMode?'#fff':'#1e293b' }}>Escolha um tema 📚</h2>

      {/* Config rápida */}
      <div style={{
        display:'flex', justifyContent:'center', alignItems:'center', gap:8, marginBottom:16,
        padding:'8px 16px', borderRadius:12,
        background: darkMode ? '#1e293b' : '#f8fafc',
      }}>
        <span style={{ fontSize:12, color:'#94a3b8' }}>
          ⏱️ {config.tempoHabilitado ? (config.tempoLimite === 0 ? '∞' : `${config.tempoLimite}s`) : 'OFF'}
        </span>
        <span style={{ color: darkMode ? '#334155' : '#e2e8f0' }}>•</span>
        <span style={{ fontSize:12, color:'#94a3b8' }}>❓ {config.questoesPorQuiz}q</span>
        <span style={{ color: darkMode ? '#334155' : '#e2e8f0' }}>•</span>
        <button onClick={() => setTela('config')} style={{
          background:'none', border:'none', cursor:'pointer', color:'#3b82f6',
          fontSize:12, fontWeight:700, padding:0
        }}>
          ⚙️ Ajustar
        </button>
      </div>

      <div style={{ display:'flex', justifyContent:'center', gap:8, marginBottom:24 }}>
        {diffs.map(({key,label,cor})=>(
          <button key={key} onClick={()=>handleDif(key)} style={{ padding:'8px 18px', borderRadius:12, border:'none', fontWeight:700, fontSize:13, cursor:'pointer', transition:'all 0.2s', background:dificuldade===key?cor:darkMode?'#334155':'#e2e8f0', color:dificuldade===key?'#fff':darkMode?'#94a3b8':'#64748b', transform:dificuldade===key?'scale(1.08)':'scale(1)', boxShadow:dificuldade===key?`0 4px 12px ${cor}55`:'none' }}>{label}</button>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {TEMAS.map((tema,idx)=>{
          const jogado = jogador.temasJogados?.includes(tema.id);
          const stats = jogador.estatisticasPorTema?.[tema.id];
          const taxa = stats&&(stats.acertos+stats.erros)>0?Math.round((stats.acertos/(stats.acertos+stats.erros))*100):null;
          return (
            <button key={tema.id} className="tema-card" onClick={()=>{setTemaAtual(tema);setTela('quiz');}}
              style={{ position:'relative', padding:'18px 16px', borderRadius:18, border:'none', cursor:'pointer', textAlign:'left', color:'#fff', transition:'all 0.25s', background:`linear-gradient(135deg,${tema.cor1},${tema.cor2})`, boxShadow:`0 8px 24px ${tema.cor2}44` }}>
              {jogado && <span style={{ position:'absolute', top:8, right:8, background:'rgba(255,255,255,0.25)', borderRadius:8, padding:'2px 6px', fontSize:11 }}>✅</span>}
              <div style={{ width:40, height:40, borderRadius:12, background:'rgba(255,255,255,0.2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, marginBottom:10 }}>{tema.icon}</div>
              <p style={{ fontWeight:700, fontSize:15, margin:'0 0 4px' }}>{tema.nome}</p>
              <p style={{ color:'rgba(255,255,255,0.7)', fontSize:11, margin:0, lineHeight:1.3 }}>{tema.desc}</p>
              {taxa!==null && (
                <div style={{ marginTop:8, display:'flex', alignItems:'center', gap:6 }}>
                  <div style={{ flex:1, height:4, background:'rgba(255,255,255,0.2)', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ height:'100%', borderRadius:2, background:'rgba(255,255,255,0.6)', width:`${taxa}%` }} />
                  </div>
                  <span style={{ fontSize:10, color:'rgba(255,255,255,0.6)' }}>{taxa}%</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      <div style={{ display:'flex', gap:10, marginTop:28 }}>
        {[
          { icon:'⚙️', label:'Configurações', tela:'config' },
          { icon:'🏆', label:'Conquistas', tela:'conquistas' },
          { icon:'📊', label:'Estatísticas', tela:'estatisticas' },
        ].map((btn)=>(
          <button key={btn.tela} onClick={()=>setTela(btn.tela)} style={{ flex:1, padding:'14px 0', borderRadius:14, border:`2px solid ${darkMode?'#334155':'#e2e8f0'}`, background:darkMode?'#1e293b':'#fff', color:darkMode?'#e2e8f0':'#334155', fontWeight:700, fontSize:13, cursor:'pointer' }}>
            {btn.icon}<br/>{btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- QUIZ ---
function TelaQuiz({ tema, jogador, setJogador, setTela, darkMode }) {
  const config = jogador.config || CONFIG_INICIAL;
  const TOTAL = config.questoesPorQuiz;
  const TEMPO_LIMITE = config.tempoHabilitado ? config.tempoLimite : 0;

  const [questaoIdx, setQuestaoIdx] = useState(0);
  const [questao, setQuestao] = useState(null);
  const [selecionada, setSelecionada] = useState(null);
  const [acertos, setAcertos] = useState(0);
  const [erros, setErros] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState(false);
  const [acertou, setAcertou] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [pausado, setPausado] = useState(false);
  const [tempo, setTempo] = useState(TEMPO_LIMITE);
  const [animKey, setAnimKey] = useState(0);
  const tempoRef = useRef(null);
  const inicioRef = useRef(Date.now());

  const novaQuestao = useCallback(() => {
    setQuestao(gerarQuestao(tema.id, jogador.dificuldade));
    setSelecionada(null);
    setFeedback(false);
    setTempo(TEMPO_LIMITE);
    setAnimKey((k)=>k+1);
  }, [tema.id, jogador.dificuldade, TEMPO_LIMITE]);

  useEffect(() => { novaQuestao(); }, [novaQuestao]);

  // Timer
  useEffect(() => {
    if (resultado || feedback || pausado || TEMPO_LIMITE === 0) return;
    tempoRef.current = setInterval(() => {
      setTempo((t) => {
        if (t <= 1) { clearInterval(tempoRef.current); responder(null); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(tempoRef.current);
  }, [questaoIdx, resultado, feedback, pausado, TEMPO_LIMITE]);

  const responder = (opcao) => {
    if (feedback) return;
    clearInterval(tempoRef.current);
    setSelecionada(opcao);
    setFeedback(true);
    const correto = opcao !== null && String(opcao) === String(questao.resposta);
    setAcertou(correto);

    // Vibração
    if (config.vibracaoHabilitada && navigator.vibrate) {
      navigator.vibrate(correto ? [50] : [100, 30, 100]);
    }

    if (correto) { setAcertos((a)=>a+1); setStreak((s)=>s+1); }
    else { setErros((e)=>e+1); setStreak(0); }

    if (config.autoProxima) {
      setTimeout(() => {
        if (questaoIdx + 1 >= TOTAL) finalizar(correto);
        else { setQuestaoIdx((q)=>q+1); novaQuestao(); }
      }, 1500);
    }
  };

  const avancar = () => {
    if (questaoIdx + 1 >= TOTAL) finalizar(acertou);
    else { setQuestaoIdx((q) => q + 1); novaQuestao(); }
  };

  const finalizar = (ultimoCorreto) => {
    const ac = acertos + (ultimoCorreto ? 1 : 0);
    const er = erros + (ultimoCorreto ? 0 : 1);
    const sk = ultimoCorreto ? streak + 1 : streak;
    const tempoTotal = Math.round((Date.now() - inicioRef.current) / 1000);
    const perfeito = ac === TOTAL;
    let xp = ac * 10;
    if (perfeito) xp += 50;
    if (jogador.dificuldade === 'medio') xp = Math.round(xp * 1.5);
    if (jogador.dificuldade === 'dificil') xp *= 2;
    // Bônus tempo curto
    if (TEMPO_LIMITE > 0 && TEMPO_LIMITE <= 15) xp = Math.round(xp * 1.25);

    const novo = { ...jogador };
    novo.totalJogos += 1; novo.totalAcertos += ac; novo.totalErros += er;
    novo.xpTotal += xp; novo.xp += xp;
    if (sk > novo.maiorStreak) novo.maiorStreak = sk;
    if (perfeito) novo.quizPerfeitos = (novo.quizPerfeitos || 0) + 1;
    if (!novo.temasJogados) novo.temasJogados = [];
    if (!novo.temasJogados.includes(tema.id)) novo.temasJogados.push(tema.id);
    if (!novo.estatisticasPorTema) novo.estatisticasPorTema = {};
    if (!novo.estatisticasPorTema[tema.id]) novo.estatisticasPorTema[tema.id] = {jogos:0,acertos:0,erros:0};
    novo.estatisticasPorTema[tema.id].jogos += 1;
    novo.estatisticasPorTema[tema.id].acertos += ac;
    novo.estatisticasPorTema[tema.id].erros += er;
    if (!novo.historicoSemanal) novo.historicoSemanal = {};
    const hoje = new Date().toISOString().split('T')[0];
    novo.historicoSemanal[hoje] = (novo.historicoSemanal[hoje]||0)+1;
    while (novo.xp >= calcXpParaNivel(novo.nivel)) { novo.xp -= calcXpParaNivel(novo.nivel); novo.nivel += 1; }
    if (!novo.conquistasDesbloqueadas) novo.conquistasDesbloqueadas = [];
    CONQUISTAS.forEach((c) => { if(!novo.conquistasDesbloqueadas.includes(c.id)&&c.condicao(novo)) novo.conquistasDesbloqueadas.push(c.id); });
    setJogador(novo); salvarJogador(novo);
    setResultado({ acertos:ac, erros:er, xpGanho:xp, tempoTotal, perfeito, streak:sk });
  };

  // RESULTADO
  if (resultado) {
    const { acertos:ac, xpGanho, tempoTotal, perfeito, streak:sk } = resultado;
    const pct = Math.round((ac/TOTAL)*100);
    let emoji,msg;
    if (pct===100){emoji='🏆';msg='PERFEITO!';}
    else if(pct>=80){emoji='🌟';msg='Excelente!';}
    else if(pct>=60){emoji='😊';msg='Muito bem!';}
    else if(pct>=40){emoji='💪';msg='Continue praticando!';}
    else{emoji='📚';msg='Vamos estudar mais!';}
    return (
      <div className="slide-up" style={{ maxWidth:420, margin:'0 auto', padding:'32px 16px' }}>
        <div style={{ background:darkMode?'#1e293b':'#fff', borderRadius:24, padding:32, textAlign:'center', boxShadow:'0 20px 50px rgba(0,0,0,0.15)' }}>
          <div style={{ fontSize:64, marginBottom:8 }}>{emoji}</div>
          <h2 style={{ color:darkMode?'#fff':'#1e293b', margin:'0 0 4px', fontSize:24, fontWeight:800 }}>{msg}</h2>
          <p style={{ color:'#94a3b8', margin:'0 0 24px' }}>{tema.icon} {tema.nome}</p>
          <div style={{ position:'relative', width:130, height:130, margin:'0 auto 24px' }}>
            <svg viewBox="0 0 100 100" style={{ width:'100%', height:'100%', transform:'rotate(-90deg)' }}>
              <circle cx="50" cy="50" r="42" fill="none" stroke={darkMode?'#334155':'#e2e8f0'} strokeWidth="8"/>
              <circle cx="50" cy="50" r="42" fill="none" stroke={pct>=80?'#10b981':pct>=50?'#f59e0b':'#ef4444'} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${pct*2.64} 264`}/>
            </svg>
            <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontSize:28, fontWeight:800, color:darkMode?'#fff':'#1e293b' }}>{ac}/{TOTAL}</span>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, marginBottom:20 }}>
            {[{val:`+${xpGanho}`,label:'XP',cor:'#3b82f6'},{val:`${sk}🔥`,label:'Streak',cor:'#f97316'},{val:`${tempoTotal}s`,label:'Tempo',cor:'#10b981'}].map((s,i)=>(
              <div key={i} style={{ padding:10, borderRadius:12, background:darkMode?'#0f172a':`${s.cor}11` }}>
                <p style={{ margin:0, fontSize:18, fontWeight:800, color:s.cor }}>{s.val}</p>
                <p style={{ margin:0, fontSize:11, color:'#94a3b8' }}>{s.label}</p>
              </div>
            ))}
          </div>
          {perfeito&&<div className="pulse-anim" style={{ background:'linear-gradient(135deg,#f59e0b,#ef4444)', color:'#fff', padding:12, borderRadius:12, fontWeight:700, marginBottom:16 }}>⭐ Quiz Perfeito! +50 XP Bônus ⭐</div>}
          <div style={{ display:'flex', gap:10 }}>
            <button onClick={()=>setTela('menu')} style={{ flex:1, padding:14, borderRadius:14, border:'none', background:darkMode?'#334155':'#f1f5f9', color:darkMode?'#e2e8f0':'#475569', fontWeight:700, fontSize:15, cursor:'pointer' }}>🏠 Menu</button>
            <button onClick={()=>{setResultado(null);setQuestaoIdx(0);setAcertos(0);setErros(0);setStreak(0);inicioRef.current=Date.now();novaQuestao();}} style={{ flex:1, padding:14, borderRadius:14, border:'none', background:`linear-gradient(135deg,${tema.cor1},${tema.cor2})`, color:'#fff', fontWeight:700, fontSize:15, cursor:'pointer' }}>🔄 Jogar de novo</button>
          </div>
        </div>
      </div>
    );
  }

  if (!questao) return null;

  const tempoPercent = TEMPO_LIMITE > 0 ? (tempo / TEMPO_LIMITE) * 100 : 100;

  return (
    <div style={{ maxWidth:500, margin:'0 auto', padding:'16px 16px' }}>
      {/* Barra superior */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
        <button onClick={()=>{clearInterval(tempoRef.current);setPausado(true);}} style={{ background:darkMode?'#334155':'#f1f5f9', border:'none', borderRadius:10, padding:'8px 14px', fontSize:14, fontWeight:700, cursor:'pointer', color:darkMode?'#e2e8f0':'#475569' }}>⏸ Pausar</button>
        <span style={{ color:darkMode?'#94a3b8':'#64748b', fontWeight:700, fontSize:14 }}>{questaoIdx+1}/{TOTAL}</span>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {streak>0 && <span style={{ fontWeight:800, fontSize:14, color:'#f97316' }}>{streak}🔥</span>}
          {TEMPO_LIMITE > 0 ? (
            <span className={tempo <= 5 ? 'timer-pulse' : ''} style={{
              fontFamily:'monospace', fontWeight:800, fontSize:14,
              color:tempo<=5?'#ef4444':tempo<=10?'#f97316':darkMode?'#94a3b8':'#64748b',
              background: tempo <= 5 ? 'rgba(239,68,68,0.1)' : 'transparent',
              padding: '4px 8px', borderRadius: 8
            }}>⏱ {tempo}s</span>
          ) : (
            <span style={{ fontSize:14, color:'#94a3b8' }}>♾️</span>
          )}
        </div>
      </div>

      {/* Timer bar */}
      {TEMPO_LIMITE > 0 && (
        <div style={{ height:4, borderRadius:2, background:darkMode?'#334155':'#e2e8f0', marginBottom:6, overflow:'hidden' }}>
          <div style={{
            height:'100%', borderRadius:2, transition:'width 1s linear',
            width:`${tempoPercent}%`,
            background: tempo <= 5 ? '#ef4444' : tempo <= 10 ? '#f97316' : `linear-gradient(90deg,${tema.cor1},${tema.cor2})`
          }} />
        </div>
      )}

      {/* Progress bar */}
      {config.mostrarProgresso && (
        <div style={{ height:6, borderRadius:3, background:darkMode?'#334155':'#e2e8f0', marginBottom:6, overflow:'hidden' }}>
          <div style={{ height:'100%', borderRadius:3, transition:'width 0.3s', width:`${(questaoIdx/TOTAL)*100}%`, background:`linear-gradient(90deg,${tema.cor1},${tema.cor2})` }}/>
        </div>
      )}

      {/* Bolinhas */}
      <div style={{ display:'flex', gap:4, justifyContent:'center', marginBottom:20 }}>
        {Array.from({length:TOTAL},(_,i)=>(
          <div key={i} style={{ width:Math.min(8, 80/TOTAL), height:Math.min(8, 80/TOTAL), borderRadius:'50%', background:i<questaoIdx?'#10b981':i===questaoIdx?tema.cor1:darkMode?'#334155':'#d1d5db', transition:'all 0.3s' }}/>
        ))}
      </div>

      {/* Questão */}
      <div key={animKey} className="fade-in" style={{ background:darkMode?'#1e293b':'#fff', borderRadius:20, padding:24, marginBottom:20, boxShadow:darkMode?'none':'0 4px 16px rgba(0,0,0,0.08)' }}>
        <span style={{ display:'inline-block', padding:'4px 12px', borderRadius:8, background:`linear-gradient(135deg,${tema.cor1},${tema.cor2})`, color:'#fff', fontSize:12, fontWeight:700, marginBottom:12 }}>{tema.icon} {tema.nome}</span>
        <p style={{ color:darkMode?'#fff':'#1e293b', fontSize:20, fontWeight:700, margin:0, whiteSpace:'pre-line', lineHeight:1.4 }}>{questao.pergunta}</p>
      </div>

      {/* Opções */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
        {questao.opcoes.map((opcao,idx)=>{
          const isSelected=selecionada!==null&&String(opcao)===String(selecionada);
          const isCorrect=String(opcao)===String(questao.resposta);
          let bg,bdr,color,shadow='none',extraStyle={};
          if(feedback){
            if(isCorrect){bg='#10b981';bdr='#10b981';color='#fff';shadow='0 6px 16px rgba(16,185,129,0.4)';extraStyle={transform:'scale(1.05)'};}
            else if(isSelected){bg='#ef4444';bdr='#ef4444';color='#fff';shadow='0 6px 16px rgba(239,68,68,0.4)';}
            else{bg=darkMode?'#1e293b':'#f8fafc';bdr=darkMode?'#334155':'#e2e8f0';color=darkMode?'#475569':'#94a3b8';extraStyle={opacity:0.4};}
          } else {bg=darkMode?'#1e293b':'#fff';bdr=darkMode?'#475569':'#d1d5db';color=darkMode?'#fff':'#1e293b';}
          const display=typeof opcao==='number'&&!Number.isInteger(opcao)?opcao.toFixed(1):opcao;
          return (
            <button key={idx} onClick={()=>!feedback&&responder(opcao)} disabled={feedback}
              style={{ padding:16, borderRadius:14, border:`2px solid ${bdr}`, background:bg, color, fontSize:18, fontWeight:700, cursor:feedback?'default':'pointer', transition:'all 0.2s', boxShadow:shadow, ...extraStyle }}>
              {feedback&&isCorrect&&'✅ '}{feedback&&isSelected&&!isCorrect&&'❌ '}{display}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {feedback && (
        <div className="pop" style={{ marginTop:16, padding:14, borderRadius:14, textAlign:'center', fontWeight:700, fontSize:16, background:acertou?'rgba(16,185,129,0.1)':'rgba(239,68,68,0.1)', color:acertou?'#10b981':'#ef4444', border:`1px solid ${acertou?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.3)'}` }}>
          {acertou ? '🎉 Correto!' : `😢 Resposta: ${questao.resposta}`}
        </div>
      )}

      {/* Botão avançar manual */}
      {feedback && !config.autoProxima && (
        <button onClick={avancar} className="glow" style={{
          width: '100%', marginTop: 12, padding: 14, borderRadius: 14, border: 'none',
          background: `linear-gradient(135deg, ${tema.cor1}, ${tema.cor2})`,
          color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer'
        }}>
          {questaoIdx + 1 >= TOTAL ? '📊 Ver Resultado' : '➡️ Próxima Questão'}
        </button>
      )}

      <TelaPausa open={pausado} onContinuar={()=>setPausado(false)} onSair={()=>{salvarJogador(jogador);setTela('menu');}} tema={tema} darkMode={darkMode} questaoAtual={questaoIdx} total={TOTAL} />
    </div>
  );
}

// --- CONQUISTAS ---
function TelaConquistas({ jogador, darkMode, setTela }) {
  return (
    <div className="fade-in" style={{ maxWidth:500, margin:'0 auto', padding:'20px 16px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <button onClick={()=>setTela('menu')} style={{ background:darkMode?'#334155':'#f1f5f9', border:'none', borderRadius:12, padding:'10px 14px', fontSize:16, cursor:'pointer', color:darkMode?'#e2e8f0':'#475569', fontWeight:700 }}>← Voltar</button>
        <h2 style={{ color:darkMode?'#fff':'#1e293b', margin:0, fontSize:22, fontWeight:800 }}>🏆 Conquistas</h2>
      </div>
      <p style={{ textAlign:'center', color:'#94a3b8', marginBottom:20 }}>{jogador.conquistasDesbloqueadas?.length||0}/{CONQUISTAS.length} desbloqueadas</p>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {CONQUISTAS.map((c)=>{
          const ok=jogador.conquistasDesbloqueadas?.includes(c.id);
          return (
            <div key={c.id} style={{ display:'flex', alignItems:'center', gap:14, padding:14, borderRadius:14, background:ok?darkMode?'#1e293b':'#fffbeb':darkMode?'#0f172a':'#f8fafc', border:`2px solid ${ok?darkMode?'rgba(234,179,8,0.3)':'#fbbf24':darkMode?'#1e293b':'#e2e8f0'}`, opacity:ok?1:0.45 }}>
              <span style={{ fontSize:30, filter:ok?'none':'grayscale(1)' }}>{c.icon}</span>
              <div style={{ flex:1 }}>
                <p style={{ margin:0, fontWeight:700, color:darkMode?'#fff':'#1e293b', fontSize:15 }}>{c.nome}</p>
                <p style={{ margin:0, fontSize:12, color:'#94a3b8' }}>{c.desc}</p>
              </div>
              {ok && <span style={{ fontSize:18, color:'#10b981' }}>✅</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- ESTATÍSTICAS ---
function TelaEstatisticas({ jogador, darkMode, setTela }) {
  const total=jogador.totalAcertos+jogador.totalErros;
  const taxa=total>0?Math.round((jogador.totalAcertos/total)*100):0;
  const hist=jogador.historicoSemanal||{};
  const hoje=new Date();
  const dias=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const semana=Array.from({length:7},(_,i)=>{const d=new Date(hoje);d.setDate(d.getDate()-(6-i));return{dia:dias[d.getDay()],jogos:hist[d.toISOString().split('T')[0]]||0};});
  const maxS=Math.max(...semana.map(s=>s.jogos),1);
  return (
    <div className="fade-in" style={{ maxWidth:500, margin:'0 auto', padding:'20px 16px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:20 }}>
        <button onClick={()=>setTela('menu')} style={{ background:darkMode?'#334155':'#f1f5f9', border:'none', borderRadius:12, padding:'10px 14px', fontSize:16, cursor:'pointer', color:darkMode?'#e2e8f0':'#475569', fontWeight:700 }}>← Voltar</button>
        <h2 style={{ color:darkMode?'#fff':'#1e293b', margin:0, fontSize:22, fontWeight:800 }}>📊 Estatísticas</h2>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:20 }}>
        {[
          {val:jogador.totalJogos,label:'Quizzes',icon:'🎮',c1:'#3b82f6',c2:'#2563eb'},
          {val:jogador.totalAcertos,label:'Acertos',icon:'✅',c1:'#10b981',c2:'#059669'},
          {val:`${taxa}%`,label:'Taxa',icon:'📈',c1:'#8b5cf6',c2:'#7c3aed'},
          {val:jogador.maiorStreak,label:'Streak',icon:'🔥',c1:'#f97316',c2:'#ef4444'},
          {val:jogador.nivel,label:'Nível',icon:'⭐',c1:'#f59e0b',c2:'#f97316'},
          {val:jogador.quizPerfeitos||0,label:'Perfeitos',icon:'🏆',c1:'#ec4899',c2:'#e11d48'},
        ].map((s,i)=>(
          <div key={i} style={{ padding:14, borderRadius:14, color:'#fff', background:`linear-gradient(135deg,${s.c1},${s.c2})` }}>
            <p style={{ margin:'0 0 4px', fontSize:22 }}>{s.icon}</p>
            <p style={{ margin:0, fontSize:22, fontWeight:800 }}>{s.val}</p>
            <p style={{ margin:0, fontSize:12, color:'rgba(255,255,255,0.7)' }}>{s.label}</p>
          </div>
        ))}
      </div>
      <div style={{ padding:20, borderRadius:18, marginBottom:20, background:darkMode?'#1e293b':'#fff' }}>
        <h3 style={{ color:darkMode?'#fff':'#1e293b', margin:'0 0 16px', fontSize:16, fontWeight:700 }}>📅 Esta semana</h3>
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:6, height:100 }}>
          {semana.map((s,i)=>(
            <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <span style={{ fontSize:10, fontWeight:700, color:darkMode?'#94a3b8':'#64748b' }}>{s.jogos||''}</span>
              <div style={{ width:'100%', borderRadius:'4px 4px 0 0', transition:'height 0.5s', height:`${Math.max((s.jogos/maxS)*80,6)}%`, background:s.jogos>0?'linear-gradient(180deg,#3b82f6,#8b5cf6)':darkMode?'#334155':'#e2e8f0' }}/>
              <span style={{ fontSize:10, color:darkMode?'#64748b':'#94a3b8' }}>{s.dia}</span>
            </div>
          ))}
        </div>
      </div>
      {jogador.estatisticasPorTema && Object.keys(jogador.estatisticasPorTema).length>0 && (
        <div style={{ padding:20, borderRadius:18, background:darkMode?'#1e293b':'#fff' }}>
          <h3 style={{ color:darkMode?'#fff':'#1e293b', margin:'0 0 16px', fontSize:16, fontWeight:700 }}>📚 Por tema</h3>
          {TEMAS.filter(t=>jogador.estatisticasPorTema[t.id]).map(t=>{
            const s=jogador.estatisticasPorTema[t.id];
            const tx=s.acertos+s.erros>0?Math.round((s.acertos/(s.acertos+s.erros))*100):0;
            return(
              <div key={t.id} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                <span style={{ fontSize:20 }}>{t.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:darkMode?'#e2e8f0':'#334155' }}>{t.nome}</span>
                    <span style={{ fontSize:12, color:'#94a3b8' }}>{tx}%</span>
                  </div>
                  <div style={{ height:6, borderRadius:3, background:darkMode?'#334155':'#e2e8f0', overflow:'hidden' }}>
                    <div style={{ height:'100%', borderRadius:3, width:`${tx}%`, background:`linear-gradient(90deg,${t.cor1},${t.cor2})`, transition:'width 0.5s' }}/>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ======================== APP ========================

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try { return JSON.parse(localStorage.getItem('darkMode_mat')) ?? true; } catch { return true; }
  });
  const [jogador, setJogador] = useState(() => carregarJogador());
  const [tela, setTela] = useState(jogador ? 'menu' : 'boasVindas');
  const [temaAtual, setTemaAtual] = useState(null);
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => { localStorage.setItem('darkMode_mat', JSON.stringify(darkMode)); }, [darkMode]);

  useEffect(() => {
    if (!jogador) return;
    const i = setInterval(() => salvarJogador(jogador), 30000);
    return () => clearInterval(i);
  }, [jogador]);

  useEffect(() => {
    const h = () => { if (jogador) salvarJogador(jogador); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [jogador]);

  const handleConfirmar = (nome, avatar) => {
    const novo = { ...JOGADOR_INICIAL, nome, avatar };
    setJogador(novo); salvarJogador(novo); setTela('menu');
  };

  if (!jogador || tela === 'boasVindas') {
    return (<><style>{styles}</style><TelaBoasVindas onConfirmar={handleConfirmar} /></>);
  }

  return (
    <>
      <style>{styles}</style>
      <div style={{ minHeight:'100vh', transition:'background 0.3s', background:darkMode?'linear-gradient(180deg,#0f172a,#1e1b4b)':'linear-gradient(180deg,#eff6ff,#f5f3ff)' }}>
        <Header jogador={jogador} darkMode={darkMode} setDarkMode={setDarkMode} onMenu={()=>setMenuAberto(true)} />
        <MenuLateral open={menuAberto} onClose={()=>setMenuAberto(false)} jogador={jogador} setTela={setTela} darkMode={darkMode} />

        {tela === 'menu' && <MenuPrincipal setTela={setTela} setTemaAtual={setTemaAtual} darkMode={darkMode} jogador={jogador} setJogador={setJogador} />}
        {tela === 'quiz' && temaAtual && <TelaQuiz tema={temaAtual} jogador={jogador} setJogador={setJogador} setTela={setTela} darkMode={darkMode} />}
        {tela === 'config' && <TelaConfiguracoes jogador={jogador} setJogador={setJogador} darkMode={darkMode} setTela={setTela} />}
        {tela === 'conquistas' && <TelaConquistas jogador={jogador} darkMode={darkMode} setTela={setTela} />}
        {tela === 'estatisticas' && <TelaEstatisticas jogador={jogador} darkMode={darkMode} setTela={setTela} />}
      </div>
    </>
  );
}