import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BookOpen, Headphones, Bookmark, Search, Settings, Play, Pause, Volume2, Repeat2, ChevronDown, ChevronLeft, ChevronRight, Languages, GraduationCap, ShieldCheck, Menu, X, CircleHelp, LoaderCircle } from "lucide-react";
import "./styles.css";

const API = "https://api.alquran.cloud/v1";
const RECITER = "ar.alafasy"; // Alafasy recitation edition; can be changed in settings later.
const FALLBACK_SURAHS = [
  { number: 1, name: "Al-Fatiha", englishName: "The Opening", numberOfAyahs: 7 },
  { number: 2, name: "Al-Baqara", englishName: "The Cow", numberOfAyahs: 286 },
  { number: 3, name: "Aal-i-Imraan", englishName: "Family of Imran", numberOfAyahs: 200 },
  { number: 4, name: "An-Nisa", englishName: "The Women", numberOfAyahs: 176 },
  { number: 5, name: "Al-Maida", englishName: "The Table Spread", numberOfAyahs: 120 },
  { number: 6, name: "Al-An'am", englishName: "The Cattle", numberOfAyahs: 165 },
  { number: 7, name: "Al-A'raf", englishName: "The Heights", numberOfAyahs: 206 },
  { number: 8, name: "Al-Anfal", englishName: "The Spoils of War", numberOfAyahs: 75 },
  { number: 9, name: "At-Tawba", englishName: "The Repentance", numberOfAyahs: 129 },
  { number: 10, name: "Yunus", englishName: "Jonah", numberOfAyahs: 109 }
];

function App() {
  const [surahs, setSurahs] = useState(FALLBACK_SURAHS);
  const [surahNo, setSurahNo] = useState(1);
  const [verses, setVerses] = useState([]);
  const [translations, setTranslations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [repeat, setRepeat] = useState(1);
  const [repeatLeft, setRepeatLeft] = useState(1);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("read");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const currentSurah = surahs.find(s => s.number === surahNo) || FALLBACK_SURAHS[0];
  const currentVerse = verses.find(v => v.numberInSurah === selected);

  useEffect(() => {
    fetch(`${API}/surah`)
      .then(r => { if (!r.ok) throw new Error("Surah list unavailable"); return r.json(); })
      .then(d => { if (d.code === 200) setSurahs(d.data); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setSelected(null); setPlaying(false);
    Promise.all([
      fetch(`${API}/surah/${surahNo}/${RECITER}`).then(r => { if (!r.ok) throw new Error("Ayetler yüklenemedi"); return r.json(); }),
      fetch(`${API}/surah/${surahNo}/tr.diyanet`).then(r => { if (!r.ok) throw new Error("Meal yüklenemedi"); return r.json(); })
    ]).then(([arabic, tr]) => {
      if (!active) return;
      if (arabic.code !== 200) throw new Error("Ayet servisi yanıt vermedi.");
      setVerses(arabic.data.ayahs || []);
      setTranslations(tr.data.ayahs || []);
      setLoading(false);
    }).catch(e => { if (active) { setError(e.message || "Veriler alınamadı."); setLoading(false); } });
    return () => { active = false; };
  }, [surahNo]);

  const filteredSurahs = useMemo(() => surahs.filter(s =>
    `${s.number} ${s.name} ${s.englishName}`.toLowerCase().includes(search.toLowerCase())
  ), [surahs, search]);

  function playVerse(number) {
    const verse = verses.find(v => v.numberInSurah === number);
    if (!verse?.audio) { setAudioError("Bu ayet için ses kaydı bulunamadı."); return; }
    setAudioError(""); setSelected(number); setRepeatLeft(repeat);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = verse.audio;
      audioRef.current.load();
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {
        setPlaying(false); setAudioError("Ses oynatılamadı. Tarayıcı bağlantısını ve ses kaynağını kontrol edin.");
      });
    }
  }

  function onEnded() {
    if (repeatLeft > 1) {
      setRepeatLeft(v => v - 1);
      if (audioRef.current) audioRef.current.play();
    } else {
      setPlaying(false);
      setRepeatLeft(repeat);
    }
  }

  function togglePlayback() {
    if (!currentVerse) { playVerse(1); return; }
    if (!audioRef.current) return;
    if (playing) { audioRef.current.pause(); setPlaying(false); }
    else { audioRef.current.play().then(() => setPlaying(true)).catch(() => setAudioError("Ses başlatılamadı.")); }
  }

  function changeSurah(n) { setSurahNo(n); window.scrollTo({ top: 0, behavior: "smooth" }); }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">۞</div><div><strong>Kur’an Öğreniyorum</strong><small>Oku · Dinle · Öğren</small></div></div>
      <div className="side-label">MENÜ</div>
      <button className={`nav-item ${tab === "read" ? "active" : ""}`} onClick={() => setTab("read")}><BookOpen size={18}/> Kur’an-ı Kerim</button>
      <button className={`nav-item ${tab === "memorize" ? "active" : ""}`} onClick={() => setTab("memorize")}><GraduationCap size={18}/> Ezber çalışması</button>
      <button className={`nav-item ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}><Bookmark size={18}/> Yer imlerim</button>
      <div className="side-spacer"/>
      <div className="sidebar-note"><div className="note-icon"><ShieldCheck size={18}/></div><strong>Güvenilir içerik</strong><p>Ayet ve meal verileri kaynak servislerden alınır. Yayın öncesi doğrulama gerektirir.</p></div>
      <div className="profile"><div className="avatar">م</div><div><strong>Misafir kullanıcı</strong><small>İlerleme bu cihazda</small></div><Settings size={17}/></div>
    </aside>

    <main className="main">
      <header className="topbar"><div className="breadcrumb">Ana sayfa <span>/</span> Kur’an-ı Kerim <span>/</span> <b>{currentSurah.name}</b></div><div className="top-actions"><span className="api-status"><i/> Ses API bağlantısı</span><button className="icon-btn" title="Yardım"><CircleHelp size={19}/></button></div></header>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow">KUR’AN-I KERİM</div><h1>Kalbinle oku,<br/><em>huzurla öğren.</em></h1><p>Ayetlere dokun, tilaveti dinle ve öğrenme yolculuğuna kendi hızında devam et.</p><div className="hero-meta"><span><BookOpen size={15}/> 114 Sure</span><span><Headphones size={15}/> Ayet bazlı dinleme</span></div></div>
        <div className="hero-art"><div className="ornament">۞</div><div className="arabic-title">الْقُرْآنُ الْكَرِيمُ</div><div className="art-caption">Nûr · Hidayet · Hikmet</div></div>
      </section>

      <div className="content-grid">
        <section className="reader-panel">
          <div className="section-heading"><div><div className="eyebrow dark">OKUMA ALANI</div><h2>Kur’an-ı Kerim</h2></div><button className="translation-toggle" onClick={() => setShowTranslation(v => !v)}><Languages size={16}/>{showTranslation ? "Meali gizle" : "Meali göster"}</button></div>
          <div className="surah-header">
            <div className="surah-number">{String(surahNo).padStart(3, "0")}</div>
            <div className="surah-info"><h3>{currentSurah.englishName || currentSurah.name}</h3><p>{currentSurah.name} · {currentSurah.numberOfAyahs || verses.length} Ayet</p></div>
            <div className="surah-arabic">{currentSurah.name}</div>
          </div>
          {loading ? <div className="loading"><LoaderCircle className="spin"/> Ayetler yükleniyor…</div> : error ? <div className="error">{error} <button onClick={() => changeSurah(surahNo)}>Yeniden dene</button></div> : <div className="verse-list" dir="rtl">
            {verses.map((v, i) => <article key={v.number} className={`verse ${selected === v.numberInSurah ? "selected" : ""}`} onClick={() => playVerse(v.numberInSurah)}>
              <div className="verse-tools"><button aria-label="Dinle"><Play size={15}/></button><span className="verse-badge">{v.numberInSurah}</span></div>
              <div className="verse-text">{v.text}</div>
              {showTranslation && <div className="translation" dir="ltr">{translations[i]?.text || "Meal henüz yüklenemedi."}</div>}
              <div className="verse-hint"><Headphones size={12}/> Dinlemek için dokun</div>
            </article>)}
          </div>}
          <div className="reader-footer"><button className="secondary-btn" disabled={surahNo <= 1} onClick={() => changeSurah(surahNo - 1)}><ChevronLeft size={16}/> Önceki sure</button><button className="secondary-btn" disabled={surahNo >= 114} onClick={() => changeSurah(surahNo + 1)}>Sonraki sure <ChevronRight size={16}/></button></div>
        </section>

        <aside className="right-column">
          <section className="card surah-picker"><div className="card-title"><div><span className="eyebrow dark">KEŞFET</span><h3>Sureler</h3></div><span className="count-pill">{surahs.length === 10 ? "Örnek liste" : "114 sure"}</span></div>
            <div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Sure ara…"/></div>
            <div className="surah-list">{filteredSurahs.map(s => <button key={s.number} className={`surah-row ${s.number === surahNo ? "chosen" : ""}`} onClick={() => changeSurah(s.number)}><span className="mini-number">{s.number}</span><span className="surah-row-name"><b>{s.englishName || s.name}</b><small>{s.name}</small></span><span className="row-arabic">{s.name}</span></button>)}</div>
          </section>
          <section className="card player-card"><div className="card-title"><div><span className="eyebrow dark">TİLAVET</span><h3>Sesli dinleme</h3></div><Volume2 size={20} className="muted"/></div>
            <div className="now-playing"><div className="sound-wave"><i/><i/><i/><i/><i/></div><div><b>{selected ? `${currentSurah.name} · Ayet ${selected}` : "Bir ayet seçin"}</b><small>Maher Al Muaiqly / API okuyucu</small></div></div>
            <div className="player-controls"><button className="round-control" onClick={() => playVerse(Math.max(1, (selected || 1) - 1))}><ChevronLeft size={18}/></button><button className="play-control" onClick={togglePlayback}>{playing ? <Pause size={20} fill="currentColor"/> : <Play size={20} fill="currentColor"/>}</button><button className="round-control" onClick={() => playVerse(Math.min(verses.length, (selected || 0) + 1))}><ChevronRight size={18}/></button></div>
            <div className="player-options"><span><Repeat2 size={14}/> Tekrar</span><select value={repeat} onChange={e => setRepeat(Number(e.target.value))}><option value="1">1 kez</option><option value="3">3 kez</option><option value="5">5 kez</option><option value="10">10 kez</option></select></div>
            {audioError && <p className="audio-error">{audioError}</p>}
            <audio ref={audioRef} onEnded={onEnded} onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)}/>
          </section>
          <section className="card learning-card"><div className="learning-icon"><GraduationCap size={20}/></div><div><b>Ezber moduna hazır</b><p>Bir ayeti seçip tekrar sayısını belirleyerek çalışmaya başlayabilirsin.</p><button onClick={() => setTab("memorize")}>Ezber çalışmasına git <ChevronRight size={14}/></button></div></section>
        </aside>
      </div>
      <footer className="footer">Kur’an Öğreniyorum <span>·</span> Eğitim ve öğrenme amaçlı başlangıç sürümü <span>·</span> Kaynak: AlQuran Cloud API</footer>
    </main>
  </div>;
}

createRoot(document.getElementById("root")).render(<App />);
