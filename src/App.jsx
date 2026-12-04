import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  XCircle, 
  Info, 
  BookOpen, 
  Sparkles,
  Eye,
  ArrowLeft,
  Zap,
  Activity,
  Cpu,
  List,
  X
} from 'lucide-react';
import LatexText from './LatexText';
import './App.css';

const BUNDLES = [
  { 
    id: 'tier1', 
    name: 'Tier 1 — Theory', 
    file: '/data/tier1_theory.json', 
    count: 38, 
    badge: 'Conceptual',
    icon: Sparkles,
    color: 'from-blue-500 to-indigo-600',
    border: '#3b82f6',
    desc: 'Core conceptual blueprints spanning Biology, Chemistry, and Fundamental Physics.' 
  },
  { 
    id: 'tier2', 
    name: 'Tier 2 — Applied', 
    file: '/data/tier2_applied.json', 
    count: 281, 
    badge: 'Applied Science',
    icon: Activity,
    color: 'from-emerald-500 to-teal-600',
    border: '#10b981',
    desc: 'Applied scientific models, graphical data interpretations, and micro-structures.' 
  },
  { 
    id: 'tier3', 
    name: 'Tier 3 — STEM', 
    file: '/data/tier3_stem.json', 
    count: 203, 
    badge: 'Advanced STEM',
    icon: Cpu,
    color: 'from-purple-500 to-pink-600',
    border: '#8b5cf6',
    desc: 'Advanced STEM problems, electric circuit schematics, vectors, and mechanics.' 
  }
];

export default function App({ buildId = '' }) {
  const [activeBundle, setActiveBundle] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [userSelectedOption, setUserSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  // Initialize Telegram Web App SDK for phone / Mini App
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor('#090d16');
      tg.setBackgroundColor('#090d16');
    } catch (_) {
      /* older clients */
    }

    try {
      tg.disableVerticalSwipes?.();
    } catch (_) {
      /* optional API */
    }

    const applyViewport = () => {
      document.documentElement.style.setProperty(
        '--tg-viewport-stable-height',
        `${tg.viewportStableHeight || window.innerHeight}px`
      );
    };

    applyViewport();
    tg.onEvent?.('viewportChanged', applyViewport);
    return () => tg.offEvent?.('viewportChanged', applyViewport);
  }, []);

  useEffect(() => {
    if (!activeBundle) return;

    setLoading(true);
    setSelectedIndex(0);
    setUserSelectedOption(null);
    setShowExplanation(false);
    setMobileListOpen(false);

    fetch(`${activeBundle.file}?t=${Date.now()}&b=${encodeURIComponent(buildId)}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then((res) => res.json())
      .then((data) => {
        setQuestions(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading dataset:', err);
        setLoading(false);
      });
  }, [activeBundle, buildId]);

  const filteredQuestions = questions.filter((q) => {
    const qText = (q.question || '').toLowerCase();
    const source = (q.source || '').toLowerCase();
    const title = (q.visual_spec?.title || '').toLowerCase();
    const query = search.toLowerCase();
    return qText.includes(query) || source.includes(query) || title.includes(query);
  });

  const currentQ = filteredQuestions[selectedIndex] || questions[0];

  const handleSelectOption = (index) => {
    setUserSelectedOption(index);
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (selectedIndex < filteredQuestions.length - 1) {
      setSelectedIndex((prev) => prev + 1);
      setUserSelectedOption(null);
      setShowExplanation(false);
    }
  };

  const handlePrev = () => {
    if (selectedIndex > 0) {
      setSelectedIndex((prev) => prev - 1);
      setUserSelectedOption(null);
      setShowExplanation(false);
    }
  };

  // SCREEN 1: LANDING PORTAL
  if (!activeBundle) {
    return (
      <div className="landing-root">
        <div className="landing-hero">
          <div className="hero-badge">
            <Zap size={14} style={{ marginRight: 6 }} /> Visual MCQ Pipeline Explorer
          </div>
          <h1 className="hero-title">Select a Visual Dataset to Inspect</h1>
          <p className="hero-subtitle">
            Choose one of the 3 generated visual MCQ tiers below to load its questions, SVG vector graphics, and LaTeX explanations into memory.
          </p>
          {buildId ? (
            <p className="build-stamp" aria-label="Build version">
              build {buildId}
            </p>
          ) : null}
        </div>

        <div className="portal-grid">
          {BUNDLES.map((bundle) => {
            const IconComp = bundle.icon;
            return (
              <div 
                key={bundle.id} 
                className="portal-card"
                style={{ borderColor: bundle.border }}
                onClick={() => setActiveBundle(bundle)}
              >
                <div className="card-header-icon" style={{ background: bundle.border }}>
                  <IconComp size={28} color="#ffffff" />
                </div>

                <div className="card-tag">{bundle.badge}</div>
                <h3 className="card-title">{bundle.name}</h3>
                <p className="card-desc">{bundle.desc}</p>

                <div className="card-footer">
                  <span className="count-badge">{bundle.count} Questions</span>
                  <button className="load-btn">
                    Load Dataset →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // SCREEN 2: QUESTION EXPLORER
  return (
    <div className="app-root">
      {/* Header Bar */}
      <header className="app-header">
        <button className="back-portal-btn" onClick={() => setActiveBundle(null)}>
          <ArrowLeft size={16} />
          <span className="back-label">Switch Dataset</span>
        </button>

        <div className="brand-title">
          <Layers className="text-indigo-400" size={22} />
          <span className="brand-name">{activeBundle.name}</span>
          <span className="badge-counter">{questions.length} Items</span>
        </div>

        <button
          className="mobile-list-toggle"
          type="button"
          aria-label={mobileListOpen ? 'Close question list' : 'Open question list'}
          onClick={() => setMobileListOpen((open) => !open)}
        >
          {mobileListOpen ? <X size={18} /> : <List size={18} />}
          <span>Questions</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="main-container">
        {mobileListOpen && (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Close question list"
            onClick={() => setMobileListOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside className={`sidebar ${mobileListOpen ? 'open' : ''}`}>
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              className="search-input"
              placeholder="Search keyword, topic, ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedIndex(0);
              }}
            />
          </div>

          <div className="question-list">
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                Loading dataset into memory...
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                No questions found.
              </div>
            ) : (
              filteredQuestions.map((q, idx) => (
                <div
                  key={idx}
                  className={`item-card ${idx === selectedIndex ? 'selected' : ''}`}
                  onClick={() => {
                    setSelectedIndex(idx);
                    setUserSelectedOption(null);
                    setShowExplanation(false);
                    setMobileListOpen(false);
                  }}
                >
                  <div className="item-header">
                    <span className="block-tag">Block #{q.block_id || idx + 1}</span>
                    <span className="difficulty-pill">Lvl {q.difficulty_level || 5}</span>
                  </div>
                  <div className="item-title-snippet">
                    <LatexText text={q.visual_spec?.title || q.question} />
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Question & Visual Detail Area */}
        <section className="detail-area">
          {loading || !currentQ ? (
            <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
              Loading MCQ details...
            </div>
          ) : (
            <div className="question-view-card">
              {/* Metadata Header */}
              <div className="question-meta">
                <span className="source-badge">
                  <BookOpen size={14} style={{ display: 'inline', marginRight: 6 }} />
                  {currentQ.source || 'Curriculum Blueprint'}
                </span>
                <span className="difficulty-pill">
                  Difficulty: {currentQ.difficulty_level || 5} / 10
                </span>
                <span className="item-counter">
                  Item {selectedIndex + 1} of {filteredQuestions.length}
                </span>
              </div>

              {/* Question Statement */}
              <div className="question-text">
                <strong style={{ color: '#818cf8', marginRight: 8 }}>Q:</strong>
                <LatexText text={currentQ.question} />
              </div>

              {/* Rendered SVG Vector Diagram Canvas */}
              {currentQ.visual && (
                <div className="visual-canvas-card">
                  <div
                    className="visual-svg-wrap"
                    dangerouslySetInnerHTML={{ __html: currentQ.visual }}
                  />
                </div>
              )}

              {/* MCQ Options Cards */}
              <div className="options-grid">
                {currentQ.options &&
                  currentQ.options.map((opt, oIdx) => {
                    const letters = ['A', 'B', 'C', 'D', 'E'];
                    const isSelected = userSelectedOption === oIdx;
                    const isCorrect = oIdx === currentQ.correct_answer_index;
                    let cardClass = '';

                    if (userSelectedOption !== null) {
                      if (isCorrect) cardClass = 'correct';
                      else if (isSelected) cardClass = 'wrong';
                    }

                    return (
                      <div
                        key={oIdx}
                        className={`option-card ${cardClass}`}
                        onClick={() => handleSelectOption(oIdx)}
                      >
                        <div className="option-letter">{letters[oIdx]}</div>
                        <div className="option-text">
                          <LatexText text={opt} />
                        </div>
                        {userSelectedOption !== null && isCorrect && (
                          <CheckCircle className="text-emerald-400" size={20} />
                        )}
                        {userSelectedOption !== null && isSelected && !isCorrect && (
                          <XCircle className="text-red-400" size={20} />
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Pedagogical Explanation Box */}
              {showExplanation && (
                <div className="explanation-box">
                  <div className="explanation-title">
                    <Info size={18} />
                    Pedagogical Explanation & Reasoning (LaTeX Rendered)
                  </div>
                  <div className="explanation-content">
                    <LatexText text={currentQ.explanation} />
                  </div>
                </div>
              )}

              {/* Navigation Footer Controls */}
              <div className="nav-footer">
                <button
                  className="nav-btn"
                  onClick={handlePrev}
                  disabled={selectedIndex === 0}
                >
                  <ChevronLeft size={18} /> Previous
                </button>

                <button
                  className="nav-btn nav-btn-accent"
                  onClick={() => setShowExplanation(!showExplanation)}
                >
                  <Eye size={18} /> {showExplanation ? 'Hide' : 'Explain'}
                </button>

                <button
                  className="nav-btn"
                  onClick={handleNext}
                  disabled={selectedIndex === filteredQuestions.length - 1}
                >
                  Next <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
