import { useEffect, useMemo, useState } from "react";
import { DECK_SUBTITLE, DECK_TITLE, slides, TOTAL_SLIDES } from "./slides";
import type { Slide } from "./slides";
import "./index.css";

function useHashIndex() {
  const fromHash = () => {
    const n = Number(window.location.hash.replace("#", ""));
    if (Number.isFinite(n) && n >= 1 && n <= TOTAL_SLIDES) return n - 1;
    return 0;
  };
  const [index, setIndex] = useState(fromHash);
  useEffect(() => {
    const onHash = () => setIndex(fromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (i: number) => {
    const next = Math.max(0, Math.min(TOTAL_SLIDES - 1, i));
    window.location.hash = String(next + 1);
    setIndex(next);
  };
  return { index, go };
}

function SlideView({ slide, reverse }: { slide: Slide; reverse: boolean }) {
  const hasImages = slide.images.length > 0;
  const showSplit =
    hasImages &&
    ["bullets", "steps", "phases", "diagram", "timeline", "media"].includes(
      slide.layout,
    ) &&
    (slide.items.length > 0 || (slide.paragraphs?.length ?? 0) > 0);

  if (slide.layout === "title") {
    return (
      <article className={`slide layout-title ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Introductory studio</p>
        <h1 className="brand-hero">{DECK_TITLE}</h1>
        <p className="lede">{slide.items[0]?.text ?? DECK_SUBTITLE}</p>
      </article>
    );
  }

  if (slide.layout === "section") {
    return (
      <article className={`slide layout-section ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Section</p>
        <h1 className="h1">{slide.title}</h1>
        {slide.items[0] && <p className="lede">{slide.items[0].text}</p>}
        {hasImages && (
          <div className="media-row single">
            {slide.images.slice(0, 1).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </article>
    );
  }

  if (slide.layout === "quote" || slide.layout === "quote-card") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <div className="quote-block">
          <p className="quote-attrib">{slide.title}</p>
          <h1 className="h1">
            {slide.items[0]?.text ?? "“The best way to predict your future is to create it.”"}
          </h1>
        </div>
        {hasImages && (
          <div className="media-row single">
            {slide.images.slice(0, 1).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </article>
    );
  }

  if (slide.layout === "compare" && slide.left && slide.right) {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Two poles</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="compare">
          {[slide.left, slide.right].map((pane) => (
            <div className="compare-pane" key={pane.label}>
              {pane.image && <img src={pane.image} alt="" />}
              <strong>{pane.label}</strong>
              <p>{pane.detail}</p>
            </div>
          ))}
        </div>
        {hasImages && (
          <div className="media-row">
            {slide.images.slice(0, 2).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </article>
    );
  }

  if (slide.layout === "cloud") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Vocabulary</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="cloud">
          {slide.items.map((it, i) => (
            <span key={it.text} style={{ animationDelay: `${i * 30}ms` }}>
              {it.text}
            </span>
          ))}
        </div>
      </article>
    );
  }

  if (slide.layout === "quiz") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Warm-up</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="quiz">
          {slide.items.map((it) => (
            <button type="button" key={it.text}>
              {it.text}
            </button>
          ))}
        </div>
      </article>
    );
  }

  if (slide.layout === "checklist") {
    const no = slide.items.filter((i) => i.kind === "no");
    const yes = slide.items.filter((i) => i.kind === "yes" || i.kind === "maybe");
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Judgment call</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="checklist">
          <div className="checklist-col">
            <h3>Skip vibe coding</h3>
            {no.map((it) => (
              <div className="check no" key={it.text}>
                <span className="mark" />
                <span>{it.text}</span>
              </div>
            ))}
          </div>
          <div className="checklist-col">
            <h3>Good fit</h3>
            {yes.map((it) => (
              <div className={`check ${it.kind ?? "yes"}`} key={it.text}>
                <span className="mark" />
                <span>{it.text}</span>
              </div>
            ))}
          </div>
        </div>
      </article>
    );
  }

  if (slide.layout === "phases") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">History</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="phases">
          {slide.items
            .filter((it) => /^\d/.test(it.text) || it.text.includes("winter") || it.text.includes("Not enough"))
            .map((it, i) => (
              <div className="phase" key={it.text} style={{ animationDelay: `${i * 40}ms` }}>
                <div className="phase-num">{String(i + 1).padStart(2, "0")}</div>
                <div>{it.text}</div>
              </div>
            ))}
        </div>
      </article>
    );
  }

  if (slide.layout === "callout") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Before we start</p>
        <h2 className="h2">{slide.title}</h2>
        {slide.items.map((it) => (
          <p className="lede" key={it.text}>
            {it.text}
          </p>
        ))}
        {slide.links.length > 0 && (
          <div className="links">
            {slide.links.map((href) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                Open survey link
              </a>
            ))}
          </div>
        )}
        {hasImages && (
          <div className="media-row single">
            {slide.images.slice(0, 1).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </article>
    );
  }

  if (slide.layout === "image") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        {slide.title && (
          <>
            <p className="kicker">Figure</p>
            <h2 className="h2">{slide.title}</h2>
          </>
        )}
        {slide.items.length > 0 && (
          <ul className="item-list">
            {slide.items.map((it, i) => (
              <li
                key={`${it.text}-${i}`}
                className={it.level ? `lvl-${it.level}` : undefined}
                style={{ animationDelay: `${i * 35}ms` }}
              >
                {it.text}
              </li>
            ))}
          </ul>
        )}
        {hasImages && (
          <div className={`media-row ${slide.images.length === 1 ? "single" : ""}`}>
            {slide.images.map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
        {slide.links.length > 0 && (
          <div className="links">
            {slide.links.map((href) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                {href}
              </a>
            ))}
          </div>
        )}
      </article>
    );
  }

  if (slide.layout === "closing") {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <p className="kicker">Assignment</p>
        <h2 className="h2">{slide.title || "Final project 3"}</h2>
        <ul className="item-list">
          {slide.items.map((it, i) => (
            <li
              key={`${it.text}-${i}`}
              className={it.level ? `lvl-${it.level}` : undefined}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              {it.text}
            </li>
          ))}
        </ul>
      </article>
    );
  }

  if (slide.layout === "prose") {
    const body = (
      <>
        <p className="kicker">Deep dive</p>
        <h2 className="h2">{slide.title}</h2>
        <div className="prose">
          {(slide.paragraphs ?? []).map((p, i) => (
            <p key={i} style={{ animationDelay: `${i * 25}ms` }}>
              {p}
            </p>
          ))}
        </div>
      </>
    );
    if (hasImages) {
      return (
        <article className={`slide ${reverse ? "reverse" : ""}`}>
          <div className="split-media">
            <div className="copy">{body}</div>
            <div className={`media-row ${slide.images.length === 1 ? "single" : ""}`}>
              {slide.images.slice(0, 3).map((src) => (
                <img key={src} src={src} alt="" />
              ))}
            </div>
          </div>
        </article>
      );
    }
    return <article className={`slide ${reverse ? "reverse" : ""}`}>{body}</article>;
  }

  // default: bullets / diagram / steps / timeline / media
  const list = (
    <ul className="item-list">
      {slide.items.map((it, i) => (
        <li
          key={`${it.text}-${i}`}
          className={it.level ? `lvl-${it.level}` : undefined}
          style={{ animationDelay: `${i * 30}ms` }}
        >
          {it.text}
        </li>
      ))}
    </ul>
  );

  if (showSplit) {
    return (
      <article className={`slide ${reverse ? "reverse" : ""}`}>
        <div className="split-media">
          <div className="copy">
            <p className="kicker">Lecture</p>
            <h2 className="h2">{slide.title}</h2>
            {list}
            {slide.links.length > 0 && (
              <div className="links">
                {slide.links.map((href) => (
                  <a key={href} href={href} target="_blank" rel="noreferrer">
                    Source
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className={`media-row ${slide.images.length === 1 ? "single" : ""}`}>
            {slide.images.slice(0, 4).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`slide ${reverse ? "reverse" : ""}`}>
      <p className="kicker">Lecture</p>
      <h2 className="h2">{slide.title}</h2>
      {list}
      {hasImages && (
        <div className={`media-row ${slide.images.length === 1 ? "single" : ""}`}>
          {slide.images.map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </div>
      )}
      {slide.links.length > 0 && (
        <div className="links">
          {slide.links.map((href) => (
            <a key={href} href={href} target="_blank" rel="noreferrer">
              {href}
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export default function App() {
  const { index, go } = useHashIndex();
  const [notesOpen, setNotesOpen] = useState(false);
  const [overview, setOverview] = useState(false);
  const [reverse, setReverse] = useState(false);
  const slide = slides[index];

  const progress = useMemo(
    () => ((index + 1) / TOTAL_SLIDES) * 100,
    [index],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        setReverse(false);
        go(index + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setReverse(true);
        go(index - 1);
      } else if (e.key === "Home") {
        go(0);
      } else if (e.key === "End") {
        go(TOTAL_SLIDES - 1);
      } else if (e.key === "n" || e.key === "N") {
        setNotesOpen((v) => !v);
      } else if (e.key === "o" || e.key === "O" || e.key === "Escape") {
        if (e.key === "Escape" && overview) setOverview(false);
        else if (e.key !== "Escape") setOverview((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, overview]);

  // Touch swipe
  useEffect(() => {
    let x0: number | null = null;
    const start = (e: TouchEvent) => {
      x0 = e.touches[0]?.clientX ?? null;
    };
    const end = (e: TouchEvent) => {
      if (x0 == null) return;
      const x1 = e.changedTouches[0]?.clientX ?? x0;
      const dx = x1 - x0;
      if (Math.abs(dx) > 50) {
        if (dx < 0) {
          setReverse(false);
          go(index + 1);
        } else {
          setReverse(true);
          go(index - 1);
        }
      }
      x0 = null;
    };
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    return () => {
      window.removeEventListener("touchstart", start);
      window.removeEventListener("touchend", end);
    };
  }, [go, index]);

  return (
    <div className="deck">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">{DECK_TITLE}</div>
          <div className="brand-sub">{DECK_SUBTITLE}</div>
        </div>
        <div className="progress" aria-hidden>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="chrome-actions">
          <button
            type="button"
            className={notesOpen ? "active" : undefined}
            onClick={() => setNotesOpen((v) => !v)}
            title="Toggle speaker notes (N)"
          >
            Notes
          </button>
          <button
            type="button"
            className={overview ? "active" : undefined}
            onClick={() => setOverview((v) => !v)}
            title="Overview (O)"
          >
            Overview
          </button>
        </div>
      </header>

      <main className="stage">
        <SlideView slide={slide} reverse={reverse} />
      </main>

      {notesOpen && slide.notes && (
        <aside className="notes-panel">
          <h3>Speaker notes</h3>
          <p>{slide.notes}</p>
        </aside>
      )}
      {notesOpen && !slide.notes && (
        <aside className="notes-panel">
          <h3>Speaker notes</h3>
          <p>No notes on this slide — content is on the face of the deck.</p>
        </aside>
      )}

      {overview && (
        <div className="overview">
          <div className="overview-grid">
            {slides.map((s, i) => (
              <button
                type="button"
                key={s.id}
                className={`overview-tile ${i === index ? "current" : ""}`}
                onClick={() => {
                  setOverview(false);
                  setReverse(i < index);
                  go(i);
                }}
              >
                <span className="num">{String(s.id).padStart(2, "0")}</span>
                <span className="ttl">{s.title || `Slide ${s.id}`}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <footer className="footer-nav">
        <div className="hint">← → · Space · N notes · O overview</div>
        <div className="counter">
          {index + 1} / {TOTAL_SLIDES}
        </div>
        <div className="nav-btns">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => {
              setReverse(true);
              go(index - 1);
            }}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => {
              setReverse(false);
              go(index + 1);
            }}
          >
            →
          </button>
        </div>
      </footer>
    </div>
  );
}
