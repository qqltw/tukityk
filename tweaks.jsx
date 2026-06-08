/* Tukituk · Tweaks */
const TT_DEFAULTS = /*EDITMODE-BEGIN*/{
  "blue": "#156ED3",
  "paper": "#F4F1EA",
  "accent": "#FFD23A",
  "displayFont": "Unbounded",
  "heroMood": "Город"
}/*EDITMODE-END*/;

const PAPER_OPTS = ['#F4F1EA','#EFEAE0','#F2EEE3','#FFFFFF'];
const BLUE_OPTS  = ['#156ED3','#0A4DA0','#1B86F3','#2B59FF'];
const ACCENT_OPTS = ['#FFD23A','#FF8A00','#7A5BFF','#00C48C'];

function TikiTweaks(){
  const [t, setTweak] = useTweaks(TT_DEFAULTS);

  React.useEffect(()=>{
    const r = document.documentElement.style;
    r.setProperty('--c-blue', t.blue);
    r.setProperty('--c-paper', t.paper);
    // derive paper-2 a touch darker
    const darker = (hex)=>{
      const n = parseInt(hex.slice(1),16);
      let R = (n>>16)&255, G = (n>>8)&255, B = n&255;
      R = Math.max(0,R-8); G = Math.max(0,G-8); B = Math.max(0,B-12);
      return '#'+((R<<16)|(G<<8)|B).toString(16).padStart(6,'0');
    };
    r.setProperty('--c-paper-2', darker(t.paper));
    r.setProperty('--c-sun', t.accent);
    r.setProperty('--f-disp', `"${t.displayFont}","Manrope",system-ui,sans-serif`);

    // hero mood
    let st = document.getElementById('tt-hero-style');
    if (!st){ st = document.createElement('style'); st.id = 'tt-hero-style'; document.head.appendChild(st); }
    const moods = {
      'Город': `background:
        radial-gradient(60% 65% at 75% 25%,rgba(21,110,211,.7),transparent 65%),
        radial-gradient(50% 50% at 12% 78%,rgba(122,91,255,.4),transparent 60%),
        linear-gradient(160deg,#0A4DA0 0%,#0A1F3A 60%,#04081A 100%);`,
      'Закат': `background:
        radial-gradient(60% 65% at 75% 25%,rgba(255,138,0,.55),transparent 65%),
        radial-gradient(50% 50% at 12% 78%,rgba(21,110,211,.5),transparent 60%),
        linear-gradient(160deg,#2A1240 0%,#0A1F3A 60%,#04081A 100%);`,
      'Полночь': `background:
        radial-gradient(60% 65% at 75% 25%,rgba(122,91,255,.45),transparent 65%),
        radial-gradient(50% 50% at 12% 78%,rgba(21,110,211,.35),transparent 60%),
        linear-gradient(160deg,#03061A 0%,#000 70%);`
    };
    st.textContent = `.hero-video::before{${moods[t.heroMood] || moods['Город']}}`;
  }, [t]);

  return (
    <TweaksPanel title="Tweaks · тукитук">
      <TweakSection label="палитра" />
      <TweakColor label="доминанта" value={t.blue} options={BLUE_OPTS} onChange={v=>setTweak('blue', v)} />
      <TweakColor label="подложка" value={t.paper} options={PAPER_OPTS} onChange={v=>setTweak('paper', v)} />
      <TweakColor label="акцент" value={t.accent} options={ACCENT_OPTS} onChange={v=>setTweak('accent', v)} />

      <TweakSection label="типографика" />
      <TweakRadio label="дисплейный шрифт" value={t.displayFont}
        options={['Unbounded','Manrope','Inter']}
        onChange={v=>setTweak('displayFont', v)} />

      <TweakSection label="hero" />
      <TweakRadio label="настроение" value={t.heroMood}
        options={['Город','Закат','Полночь']}
        onChange={v=>setTweak('heroMood', v)} />
    </TweaksPanel>
  );
}

(function mount(){
  const el = document.getElementById('tweaks-root');
  if (!el || !window.useTweaks){ return setTimeout(mount, 60); }
  ReactDOM.createRoot(el).render(<TikiTweaks />);
})();
