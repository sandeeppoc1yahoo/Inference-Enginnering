import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircuitBoard,
  ClipboardList,
  Clock,
  Compass,
  Cpu,
  Layers,
  Library,
  Lightbulb,
  Menu,
  Moon,
  Pause,
  Play,
  Rocket,
  Search,
  Sparkles,
  Sun,
  Target,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { chapters, flatLessons } from './data';
import type { FlatLesson } from './types';
import { Visual } from './components/Visual';

const ICONS: Record<string, LucideIcon> = {
  compass: Compass,
  clipboard: ClipboardList,
  cpu: Cpu,
  circuit: CircuitBoard,
  layers: Layers,
  zap: Zap,
  sparkles: Sparkles,
  rocket: Rocket,
  'book-open': BookOpen,
};

const CHAPTER_LABELS: Record<string, string> = {
  flow: 'Flow',
  stack: 'Stack',
  compare: 'Side by side',
  bars: 'Comparison',
  matrix: 'Matrix',
  tokens: 'Tokens',
  timeline: 'Timeline',
  roofline: 'Roofline',
  memory: 'Budget',
  pillars: 'Map',
  formula: 'Formula',
  quadrant: 'Tradeoff map',
  stats: 'Numbers',
};

function parseHash(): { lessonId: string; step: number } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [lessonId = '', stepText = '1'] = raw.split('/');
  const step = Number.parseInt(stepText, 10);
  return { lessonId, step: Number.isFinite(step) && step > 0 ? step : 1 };
}

function readRoute(): { lessonId: string; step: number } {
  const parsed = parseHash();
  const lesson = flatLessons.find((item) => item.id === parsed.lessonId) ?? flatLessons[0];
  const step = Math.min(Math.max(parsed.step, 1), lesson.steps.length);
  return { lessonId: lesson.id, step };
}

function lessonHash(id: string, step = 1) {
  return `#/${id}/${step}`;
}

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function loadVisited(): Set<string> {
  try {
    const raw = localStorage.getItem('inference-course:visited');
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const initialLesson = flatLessons.find((item) => item.id === route.lessonId) ?? flatLessons[0];

  const [playing, setPlaying] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  );
  const [visited, setVisited] = useState<Set<string>>(loadVisited);
  const [openChapters, setOpenChapters] = useState<Set<string>>(() => new Set([initialLesson.chapterId]));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const lesson = flatLessons.find((item) => item.id === route.lessonId) ?? flatLessons[0];
  const stepIndex = Math.min(Math.max(route.step - 1, 0), lesson.steps.length - 1);
  const step = lesson.steps[stepIndex];
  const chapter = chapters.find((item) => item.id === lesson.chapterId) ?? chapters[0];
  const Icon = ICONS[chapter.icon] ?? Layers;
  const lessonPosition = flatLessons.findIndex((item) => item.id === lesson.id);
  const prevLesson = lessonPosition > 0 ? flatLessons[lessonPosition - 1] : null;
  const nextLesson = lessonPosition < flatLessons.length - 1 ? flatLessons[lessonPosition + 1] : null;

  const completedLessons = useMemo(
    () =>
      new Set(
        flatLessons
          .filter((item) => item.steps.every((_, i) => visited.has(`${item.id}:${i}`)))
          .map((item) => item.id),
      ),
    [visited],
  );

  const goTo = useCallback((lessonId: string, step1 = 1) => {
    const nextRoute = readRouteFor(lessonId, step1);
    const hash = lessonHash(nextRoute.lessonId, nextRoute.step);
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute(nextRoute);
    setSidebarOpen(false);
  }, []);

  const readRouteFor = (lessonId: string, step1: number) => {
    const target = flatLessons.find((item) => item.id === lessonId) ?? flatLessons[0];
    return { lessonId: target.id, step: Math.min(Math.max(step1, 1), target.steps.length) };
  };

  const goPrev = useCallback(() => {
    if (stepIndex > 0) goTo(lesson.id, stepIndex);
    else if (prevLesson) goTo(prevLesson.id, prevLesson.steps.length);
  }, [goTo, lesson.id, prevLesson, stepIndex]);

  const goNext = useCallback(() => {
    if (stepIndex < lesson.steps.length - 1) goTo(lesson.id, stepIndex + 2);
    else if (nextLesson) goTo(nextLesson.id, 1);
    else setPlaying(false);
  }, [goTo, lesson.id, lesson.steps.length, nextLesson, stepIndex]);

  // Keep the URL canonical and valid.
  useEffect(() => {
    const hash = lessonHash(lesson.id, stepIndex + 1);
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  }, [lesson.id, stepIndex]);

  // Respond to back/forward buttons.
  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Open the active chapter when the lesson changes.
  useEffect(() => {
    setOpenChapters((prev) => {
      if (prev.has(lesson.chapterId)) return prev;
      const next = new Set(prev);
      next.add(lesson.chapterId);
      return next;
    });
    window.scrollTo({ top: 0 });
    document.querySelector('.main')?.scrollTo({ top: 0 });
  }, [lesson.chapterId, lesson.id]);

  // Remember every step the learner has reached.
  useEffect(() => {
    const key = `${lesson.id}:${stepIndex}`;
    setVisited((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      try {
        localStorage.setItem('inference-course:visited', JSON.stringify([...next]));
      } catch {
        /* storage is optional */
      }
      return next;
    });
  }, [lesson.id, stepIndex]);

  // Auto-advance while playing.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stepIndex < lesson.steps.length - 1) goTo(lesson.id, stepIndex + 2);
      else if (nextLesson) goTo(nextLesson.id, 1);
      else setPlaying(false);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [playing, lesson.id, lesson.steps.length, stepIndex, nextLesson, goTo]);

  // Keyboard shortcuts.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setSidebarOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        searchOpen ||
        target?.closest('input, textarea, select, button, a, [contenteditable="true"]')
      ) {
        return;
      }
      if (event.code === 'Space') {
        event.preventDefault();
        setPlaying((value) => !value);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, searchOpen]);

  // Focus and clear the search dialog when it opens.
  useEffect(() => {
    if (!searchOpen) return;
    setQuery('');
    const timer = window.setTimeout(() => searchRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('inference-course:theme', next);
    } catch {
      /* storage is optional */
    }
    setTheme(next);
  };

  const toggleChapter = (id: string) => {
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visitedCount = flatLessons.reduce(
    (sum, item) => sum + item.steps.filter((_, i) => visited.has(`${item.id}:${i}`)).length,
    0,
  );
  const totalSteps = flatLessons.reduce((sum, item) => sum + item.steps.length, 0);
  const progress = Math.round((completedLessons.size / flatLessons.length) * 100);
  const goalsDone = lesson.steps.filter((_, i) => visited.has(`${lesson.id}:${i}`)).length;
  const atStart = lessonPosition === 0 && stepIndex === 0;
  const atEnd = !nextLesson && stepIndex === lesson.steps.length - 1;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return flatLessons
        .filter((item) => item.chapterId === lesson.chapterId)
        .slice(0, 6)
        .map((item) => ({ lesson: item, step: 1, kind: 'Lesson', snippet: item.summary }));
    }
    const direct: { lesson: FlatLesson; step: number; kind: string; snippet: string }[] = [];
    const related: { lesson: FlatLesson; step: number; kind: string; snippet: string }[] = [];
    for (const item of flatLessons) {
      const headline = `${item.title} ${item.chapterTitle}`.toLowerCase();
      if (headline.includes(q) || item.summary.toLowerCase().includes(q)) {
        direct.push({ lesson: item, step: 1, kind: 'Lesson', snippet: item.summary });
        continue;
      }
      const matchIndex = item.steps.findIndex((s) =>
        `${s.title} ${s.body.join(' ')} ${s.points?.join(' ') ?? ''} ${s.kind}`.toLowerCase().includes(q),
      );
      if (matchIndex >= 0) {
        related.push({
          lesson: item,
          step: matchIndex + 1,
          kind: `Step ${matchIndex + 1} · ${item.steps[matchIndex].kind}`,
          snippet: item.steps[matchIndex].title,
        });
      }
    }
    return [...direct, ...related].slice(0, 10);
  }, [lesson.chapterId, query]);

  const pickResult = (item: { lesson: FlatLesson; step: number }) => {
    setSearchOpen(false);
    goTo(item.lesson.id, item.step);
  };

  return (
    <div className="app">
      <header className="header">
        <button
          className="tool-btn menu-btn"
          type="button"
          aria-label="Open course menu"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          <Menu size={19} />
        </button>
        <a className="brand" href={lessonHash(flatLessons[0].id, 1)} onClick={() => { setSidebarOpen(false); }}>
          <svg className="brand__logo" viewBox="0 0 36 36" width="34" height="34" aria-hidden="true">
            <path d="M18 3.5 31 10.6v14.8L18 32.5 5 25.4V10.6Z" fill="#F4AA79" />
            <path d="M5 10.6 18 17.7l13-7.1L18 3.5Z" fill="#F8CFA6" />
            <path d="M18 17.7v14.8l13-7.1V10.6Z" fill="#E99555" />
            <path d="M18 3.5 31 10.6v14.8L18 32.5 5 25.4V10.6ZM5 10.6 18 17.7l13-7.1M18 17.7v14.8" fill="none" stroke="#C26A35" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M12 17.5h4v10h-4zM20 14h4v13.5h-4z" fill="#fff" opacity=".85" />
          </svg>
          <span className="brand__text">
            <strong>Inference Visualized</strong>
            <small>Inference Engineering · Philip Kiely</small>
          </span>
        </a>
        <nav className="topnav" aria-label="Primary">
          <button
            type="button"
            className={`topnav__item ${lesson.chapterId !== 'reference' ? 'is-active' : ''}`}
            onClick={() => goTo(flatLessons[0].id, 1)}
          >
            <BookOpen size={19} strokeWidth={1.8} />
            <span>Tutorials</span>
          </button>
          <button
            type="button"
            className={`topnav__item ${lesson.id === 'inference-glossary' ? 'is-active' : ''}`}
            onClick={() => goTo('inference-glossary', 1)}
          >
            <BookMarked size={19} strokeWidth={1.8} />
            <span>Glossary</span>
          </button>
          <button
            type="button"
            className={`topnav__item ${lesson.id === 'recommended-reading' ? 'is-active' : ''}`}
            onClick={() => goTo('recommended-reading', 1)}
          >
            <Library size={19} strokeWidth={1.8} />
            <span>Reading</span>
          </button>
        </nav>
        <div className="header__tools">
          <button className="search-btn" type="button" onClick={() => setSearchOpen(true)} aria-label="Search topics">
            <Search size={16} />
            <span className="search-btn__hint">Search topics…</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button className="tool-btn" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="shell">
        <div className={`sidebar-scrim ${sidebarOpen ? 'is-open' : ''}`} onClick={() => setSidebarOpen(false)} />
        <aside className={`sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Course outline">
          <div className="sidebar__top">
            <div className="sidebar__heading">
              <span className="sidebar__book"><BookOpen size={18} /></span>
              <strong>Course</strong>
              <small>{flatLessons.length} lessons</small>
            </div>
            <div className="progress" aria-label={`${progress}% of lessons complete`}>
              <span style={{ width: `${progress}%` }} />
            </div>
            <p className="sidebar__progress">
              <b>{completedLessons.size}</b> of {flatLessons.length} lessons · {visitedCount}/{totalSteps} steps
            </p>
          </div>

          <nav className="chapters">
            {chapters.map((ch) => {
              const chDone = ch.lessons.filter((item) => completedLessons.has(item.id)).length;
              const isOpen = openChapters.has(ch.id);
              return (
                <section className={`chapter ${isOpen ? 'is-open' : ''} ${ch.id === lesson.chapterId ? 'is-current' : ''}`} key={ch.id}>
                  <button className="chapter__btn" type="button" onClick={() => toggleChapter(ch.id)} aria-expanded={isOpen}>
                    <ChevronDown className="chapter__chev" size={15} />
                    <Icon size={17} strokeWidth={1.9} />
                    <span className="chapter__name">{ch.number}. {ch.title}</span>
                    <span className="chapter__count">{chDone}/{ch.lessons.length}</span>
                  </button>
                  {isOpen && (
                    <div className="chapter__lessons">
                      {ch.lessons.map((item) => {
                        const done = completedLessons.has(item.id);
                        const active = item.id === lesson.id;
                        return (
                          <a
                            key={item.id}
                            href={lessonHash(item.id, 1)}
                            className={`lesson-link ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setSidebarOpen(false)}
                          >
                            <span className="lesson-dot">{done && <Check size={10} strokeWidth={3} />}</span>
                            <span>{item.title}</span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </nav>
          <div className="sidebar__foot">
            <p>Visual companion to <b>Inference Engineering</b> by Philip Kiely.</p>
            <span>Baseten Books · 2026</span>
          </div>
        </aside>

        <main className="main">
          <div className="lesson-head">
            <div>
              <div className="eyebrow">Chapter {chapter.number} · {chapter.title}</div>
              <h1>{lesson.title}</h1>
              <p>{lesson.summary}</p>
              <div className="lesson-meta">
                <span><Clock size={14} /> {lesson.minutes} min</span>
                <span>{lesson.steps.length} steps</span>
                <span>{visited.has(`${lesson.id}:0`) ? 'In progress' : 'New'}</span>
              </div>
            </div>
            <div className="chapter-chip">
              <Icon size={16} />
              <span>{chapter.number}. {chapter.title}</span>
            </div>
          </div>

          <section className="stage-card" aria-label="Interactive lesson visual">
            <div className="stage-top">
              <div className="stage-top__left">
                <span className="stage-step">Step {stepIndex + 1} of {lesson.steps.length}</span>
                <span className={`kind-badge kind-${step.kind.toLowerCase()}`}>{step.kind}</span>
                <span className="stage-kind">{CHAPTER_LABELS[step.scene.kind] ?? 'Visual'}</span>
              </div>
              <span className={`live-pill ${playing ? 'is-live' : ''}`}>
                <i />{playing ? 'Playing' : 'Paused'}
              </span>
            </div>

            <div className="stage">
              <Visual key={`${lesson.id}-${stepIndex}`} scene={step.scene} playing={playing} />
            </div>

            <div className="player">
              <div className="player__row">
                <button className="player__nav" type="button" onClick={goPrev} disabled={atStart} aria-label="Previous step">
                  <ChevronLeft size={19} />
                </button>
                <button className="player__play" type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pause lesson' : 'Play lesson'}>
                  {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                  <kbd>Space</kbd>
                </button>
                <div className="dots" role="tablist" aria-label="Lesson steps">
                  {lesson.steps.map((s, i) => (
                    <button
                      key={`${s.title}-${i}`}
                      type="button"
                      role="tab"
                      aria-selected={i === stepIndex}
                      aria-label={`Step ${i + 1}: ${s.title}`}
                      title={`${i + 1}. ${s.title}`}
                      className={`dot ${i === stepIndex ? 'is-active' : ''} ${visited.has(`${lesson.id}:${i}`) ? 'is-visited' : ''}`}
                      onClick={() => goTo(lesson.id, i + 1)}
                    >
                      <span />
                    </button>
                  ))}
                </div>
                <button className="player__nav" type="button" onClick={goNext} disabled={atEnd} aria-label="Next step">
                  <ChevronRight size={19} />
                </button>
              </div>
              {playing && <div className="autoplay-track" key={`${lesson.id}-${stepIndex}`}><i /></div>}
            </div>
          </section>

          <div className="step-summary">
            <span>Now learning</span>
            <strong>{step.title}</strong>
            <p>Use the arrow keys to step through. Press <kbd>Space</kbd> to play automatically.</p>
          </div>
        </main>

        <aside className="aside" aria-label="Step explanation">
          <article className="aside__card">
            <div className="aside__meta">
              <span>Step {stepIndex + 1} of {lesson.steps.length}</span>
              <span className={`kind-badge kind-${step.kind.toLowerCase()}`}>{step.kind}</span>
            </div>
            <h2>{step.title}</h2>
            {step.body.map((paragraph, i) => (
              <p key={i}><Rich text={paragraph} /></p>
            ))}

            {step.callout && (
              <div className={`callout callout--${step.callout.tone ?? 'insight'}`}>
                {step.callout.tone === 'warning' ? <AlertTriangle size={17} /> : <Lightbulb size={17} />}
                <div>
                  {step.callout.title && <strong>{step.callout.title}</strong>}
                  <p><Rich text={step.callout.text} /></p>
                </div>
              </div>
            )}

            {step.formula && (
              <div className="formula-box">
                <code>{step.formula.expr}</code>
                {step.formula.note && <p><Rich text={step.formula.note} /></p>}
              </div>
            )}

            {step.table && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>{step.table.head.map((head) => <th key={head}>{head}</th>)}</tr>
                  </thead>
                  <tbody>
                    {step.table.rows.map((row, i) => (
                      <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {step.code && (
              <pre className="code-box"><code>{step.code.text}</code></pre>
            )}

            {step.points && (
              <div className="keypoints">
                <h3>Key points</h3>
                <ul>
                  {step.points.map((point, i) => (
                    <li key={i}>
                      <span><Check size={11} strokeWidth={3} /></span>
                      <Rich text={point} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <section className="aside__card goals-card">
            <div className="goals-head">
              <span><Target size={17} /></span>
              <h3>You’ll learn</h3>
              <small>{goalsDone}/{lesson.goals.length}</small>
            </div>
            <ol className="goals">
              {lesson.goals.map((goal, i) => {
                const done = visited.has(`${lesson.id}:${i}`);
                return (
                  <li key={i}>
                    <button type="button" className={i === stepIndex ? 'is-current' : ''} onClick={() => goTo(lesson.id, i + 1)}>
                      <span className={`goal-mark ${done ? 'is-done' : ''}`}>{done ? <Check size={11} strokeWidth={3} /> : i + 1}</span>
                      <span>{goal}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <p className="source-note">
            Adapted from <b>Inference Engineering</b> by Philip Kiely (Baseten Books, 2026). This visual course is a learning companion, not a replacement for the book.
          </p>
        </aside>
      </div>

      {searchOpen && (
        <div className="search-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}>
          <div className="search-modal" role="dialog" aria-modal="true" aria-label="Search the course">
            <div className="search-modal__input">
              <Search size={19} />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search lessons, terms and ideas…"
                aria-label="Search lessons, terms and ideas"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && results[0]) pickResult(results[0]);
                }}
              />
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={18} /></button>
            </div>
            <div className="search-modal__head">
              {query.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'In this chapter'}
            </div>
            <div className="search-results">
              {results.map((result) => (
                <button key={`${result.lesson.id}-${result.step}`} type="button" className="search-result" onClick={() => pickResult(result)}>
                  <span className="search-result__icon"><BookOpen size={17} /></span>
                  <span className="search-result__text">
                    <strong>{result.lesson.title}</strong>
                    <small>{result.kind} · {result.snippet}</small>
                  </span>
                  <ChevronRight size={17} className="search-result__arrow" />
                </button>
              ))}
              {results.length === 0 && (
                <div className="search-empty">
                  <p>No lesson matches “{query}”.</p>
                  <span>Try “KV cache”, “quantization”, “cold start” or “TTFT”.</span>
                </div>
              )}
            </div>
            <div className="search-modal__foot">
              <span><kbd>Enter</kbd> open first result</span>
              <span><kbd>Esc</kbd> close</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
