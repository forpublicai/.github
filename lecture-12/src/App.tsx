import { useEffect, useState, type ReactNode } from "react";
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

function SlideShell({
  reverse,
  title,
  titleClass = "h2",
  children,
}: {
  reverse: boolean;
  title?: string;
  titleClass?: "h1" | "h2" | "brand-hero";
  children?: ReactNode;
}) {
  return (
    <article className={`slide ${reverse ? "reverse" : ""}`}>
      {title ? (
        <header className="slide-head">
          {titleClass === "h1" ? (
            <h1 className="h1">{title}</h1>
          ) : titleClass === "brand-hero" ? (
            <h1 className="brand-hero">{title}</h1>
          ) : (
            <h2 className="h2">{title}</h2>
          )}
        </header>
      ) : null}
      {children ? <div className="slide-body">{children}</div> : null}
    </article>
  );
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
      <SlideShell
        reverse={reverse}
        title={DECK_TITLE}
        titleClass="brand-hero"
      >
        <p className="lede">{slide.items[0]?.text ?? DECK_SUBTITLE}</p>
      </SlideShell>
    );
  }

  if (slide.layout === "section") {
    return (
      <SlideShell reverse={reverse} title={slide.title} titleClass="h1">
        {slide.items[0] && <p className="lede">{slide.items[0].text}</p>}
        {hasImages && (
          <div className="media-row single">
            {slide.images.slice(0, 1).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        )}
      </SlideShell>
    );
  }

  if (slide.layout === "quote" || slide.layout === "quote-card") {
    return (
      <article className={`slide layout-quote ${reverse ? "reverse" : ""}`}>
        <blockquote className="quote-fill">
          <p className="quote-text">
            {slide.items[0]?.text ??
              "“The best way to predict your future is to create it.”"}
          </p>
          {slide.title ? (
            <footer className="quote-attrib">{slide.title}</footer>
          ) : null}
        </blockquote>
        {hasImages && (
          <div className="media-row single quote-media">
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
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="compare">
          {[slide.left, slide.right].map((pane) => (
            <div className="compare-pane" key={pane.label}>
              {pane.image && (
                <div className="fig">
                  <img src={pane.image} alt="" />
                </div>
              )}
              <strong>{pane.label}</strong>
              <p>{pane.detail}</p>
            </div>
          ))}
        </div>
      </SlideShell>
    );
  }

  if (slide.layout === "cloud") {
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="cloud">
          {slide.items.map((it) => (
            <span key={it.text}>{it.text}</span>
          ))}
        </div>
      </SlideShell>
    );
  }

  if (slide.layout === "quiz") {
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="quiz">
          {slide.items.map((it) => (
            <button type="button" key={it.text}>
              {it.text}
            </button>
          ))}
        </div>
      </SlideShell>
    );
  }

  if (slide.layout === "checklist") {
    const no = slide.items.filter((i) => i.kind === "no");
    const yes = slide.items.filter(
      (i) => i.kind === "yes" || i.kind === "maybe",
    );
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="checklist">
          <div className="checklist-col">
            <h3>Skip vibe coding</h3>
            {no.map((it) => (
              <div className="check no" key={it.text}>
                <span className="mark">No</span>
                <span>{it.text}</span>
              </div>
            ))}
          </div>
          <div className="checklist-col">
            <h3>Good fit</h3>
            {yes.map((it) => (
              <div className={`check ${it.kind ?? "yes"}`} key={it.text}>
                <span className="mark">
                  {it.kind === "maybe" ? "Maybe" : "Yes"}
                </span>
                <span>{it.text}</span>
              </div>
            ))}
          </div>
        </div>
      </SlideShell>
    );
  }

  if (slide.layout === "phases") {
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="phases">
          {slide.items
            .filter(
              (it) =>
                /^\d/.test(it.text) ||
                it.text.includes("winter") ||
                it.text.includes("Not enough"),
            )
            .map((it, i) => (
              <div className="phase" key={it.text}>
                <div className="phase-num">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div>{it.text}</div>
              </div>
            ))}
        </div>
      </SlideShell>
    );
  }

  if (slide.layout === "callout") {
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        {slide.items.map((it) => (
          <p className="lede" key={it.text}>
            {it.text}
          </p>
        ))}
        {slide.links.length > 0 && (
          <div className="links">
            {slide.links.map((href) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                Open link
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
      </SlideShell>
    );
  }

  if (slide.layout === "image") {
    return (
      <SlideShell
        reverse={reverse}
        title={slide.title || undefined}
      >
        {slide.items.length > 0 && (
          <ul className="item-list">
            {slide.items.map((it, i) => (
              <li
                key={`${it.text}-${i}`}
                className={it.level ? `lvl-${it.level}` : undefined}
              >
                {it.text}
              </li>
            ))}
          </ul>
        )}
        {hasImages && (
          <div
            className={`media-row ${slide.images.length === 1 ? "single" : ""}`}
          >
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
      </SlideShell>
    );
  }

  if (slide.layout === "prose") {
    const body = (
      <div className="prose">
        {(slide.paragraphs ?? []).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    );
    if (hasImages) {
      return (
        <SlideShell reverse={reverse} title={slide.title}>
          <div className="split-media">
            <div className="copy">{body}</div>
            <div
              className={`media-row ${slide.images.length === 1 ? "single" : ""}`}
            >
              {slide.images.slice(0, 3).map((src) => (
                <img key={src} src={src} alt="" />
              ))}
            </div>
          </div>
        </SlideShell>
      );
    }
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        {body}
      </SlideShell>
    );
  }

  const list = (
    <ul className="item-list">
      {slide.items.map((it, i) => (
        <li
          key={`${it.text}-${i}`}
          className={it.level ? `lvl-${it.level}` : undefined}
        >
          {it.href ? (
            <a
              className="item-link"
              href={it.href}
              target="_blank"
              rel="noreferrer"
            >
              {it.text}
            </a>
          ) : (
            it.text
          )}
        </li>
      ))}
    </ul>
  );

  const itemHrefs = new Set(
    slide.items.map((it) => it.href).filter(Boolean) as string[],
  );
  const extraLinks = slide.links.filter((href) => !itemHrefs.has(href));

  if (showSplit) {
    return (
      <SlideShell reverse={reverse} title={slide.title}>
        <div className="split-media">
          <div className="copy">
            {list}
            {extraLinks.length > 0 && (
              <div className="links">
                {extraLinks.map((href) => (
                  <a key={href} href={href} target="_blank" rel="noreferrer">
                    Source
                  </a>
                ))}
              </div>
            )}
          </div>
          <div
            className={`media-row ${slide.images.length === 1 ? "single" : ""}`}
          >
            {slide.images.slice(0, 4).map((src) => (
              <img key={src} src={src} alt="" />
            ))}
          </div>
        </div>
      </SlideShell>
    );
  }

  return (
    <SlideShell reverse={reverse} title={slide.title}>
      {list}
      {hasImages && (
        <div
          className={`media-row ${slide.images.length === 1 ? "single" : ""}`}
        >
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
    </SlideShell>
  );
}

export default function App() {
  const { index, go } = useHashIndex();
  const [notesOpen, setNotesOpen] = useState(false);
  const [overview, setOverview] = useState(false);
  const [reverse, setReverse] = useState(false);
  const slide = slides[index];
  const hasNotes = Boolean(slide.notes?.trim());
  const isCover = index === 0;

  useEffect(() => {
    if (!hasNotes) setNotesOpen(false);
  }, [hasNotes, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const metaOrCtrl = e.metaKey || e.ctrlKey;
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
      } else if ((e.key === "r" || e.key === "R") && !metaOrCtrl && !e.altKey) {
        e.preventDefault();
        setReverse(true);
        go(0);
      } else if ((e.key === "n" || e.key === "N") && hasNotes && !metaOrCtrl) {
        setNotesOpen((v) => !v);
      } else if (metaOrCtrl && e.key === ".") {
        e.preventDefault();
        setOverview((v) => !v);
      } else if (e.key === "Escape" && overview) {
        setOverview(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, overview, hasNotes]);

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
      <div className={`deck-main ${isCover ? "is-cover" : "is-inner"}`}>
        {overview && (
          <aside className="overview-panel" aria-label="Slide outline">
            <h2>Outline</h2>
            <div className="overview-list">
              {slides.map((s, i) => (
                <button
                  type="button"
                  key={s.id}
                  className={`overview-item ${i === index ? "current" : ""}`}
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
          </aside>
        )}
        {isCover && (
          <header className="topbar">
            <div className="brand">
              <div className="brand-mark">{DECK_TITLE}</div>
              <div className="brand-sub">{DECK_SUBTITLE}</div>
            </div>
            <div className="chrome-actions">
              <button
                type="button"
                className={overview ? "active" : undefined}
                onClick={() => setOverview((v) => !v)}
              >
                Outline
              </button>
              <div className="counter">
                {index + 1}/{TOTAL_SLIDES}
              </div>
            </div>
          </header>
        )}

        <main className="stage">
          <SlideView slide={slide} reverse={reverse} />
        </main>

        {notesOpen && hasNotes && (
          <aside className="notes-panel">
            <h3>Notes</h3>
            <p>{slide.notes}</p>
          </aside>
        )}

        <footer className="footer-nav">
          <div className="footer-side footer-side-left">
            {!isCover && (
              <button
                type="button"
                className={`chrome-min ${overview ? "active" : ""}`}
                onClick={() => setOverview((v) => !v)}
              >
                Outline
              </button>
            )}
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
          <div className="footer-side footer-side-right">
            {hasNotes && (
              <button
                type="button"
                className={`chrome-min ${notesOpen ? "active" : ""}`}
                onClick={() => setNotesOpen((v) => !v)}
              >
                Notes
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
