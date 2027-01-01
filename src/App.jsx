import { useEffect, useState } from "react";
import SignpostScene from "./components/SignpostScene.jsx";
import { modules } from "./data/modules.js";

function BrandMark() {
  return (
    <a className="brand" href="#top" aria-label="Clarivo home">
      <span className="brand-symbol"><span /><span /><span /></span>
      <span className="brand-word">clarivo<span className="brand-dot">.</span></span>
    </a>
  );
}

function ModuleModal({ module, onClose, clientDescription = "", onSaveDescription }) {
  const [descriptionDraft, setDescriptionDraft] = useState(clientDescription);
  const [descriptionSaved, setDescriptionSaved] = useState(Boolean(clientDescription));

  useEffect(() => {
    setDescriptionDraft(clientDescription);
    setDescriptionSaved(Boolean(clientDescription));
  }, [module?.id, clientDescription]);

  useEffect(() => {
    if (!module) return undefined;
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [module, onClose]);

  if (!module) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="module-modal" role="dialog" aria-modal="true" aria-labelledby="module-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close module details">×</button>
        <div className="modal-kicker"><span className="live-dot" /> CLARIVO MODULE / {module.number}</div>
        <div className="modal-icon" style={{ "--module-accent": module.accent }}>{module.icon}</div>
        <p className="modal-eyebrow">{module.eyebrow}</p>
        <h2 id="module-modal-title">{module.title}<span>.</span></h2>
        <p className="modal-description">{module.detail}</p>
        <div className="modal-client-input">
          <label htmlFor="modal-client-description">CLIENT-PROVIDED DESCRIPTION</label>
          <textarea
            id="modal-client-description"
            value={descriptionDraft}
            onChange={(event) => {
              setDescriptionDraft(event.target.value);
              setDescriptionSaved(false);
            }}
            placeholder="Add the client's exact explanation, expectations or additional details..."
            rows={4}
            maxLength={1200}
          />
          <div className="modal-client-actions">
            <span>{descriptionSaved ? "Saved in this browser" : "This note is kept with this module"}</span>
            <button
              type="button"
              onClick={() => {
                onSaveDescription?.(module.id, descriptionDraft.trim());
                setDescriptionSaved(true);
              }}
              disabled={!descriptionDraft.trim()}
            >
              {descriptionSaved ? "Saved ✓" : "Save description"}
            </button>
          </div>
        </div>
        <div className="modal-rule" />
        <div className="modal-footer">
          <span>CLARITY BEFORE CREATION</span>
          <button className="modal-done" onClick={onClose}>Back to signpost <span>↗</span></button>
        </div>
      </section>
    </div>
  );
}

const featureCards = [
  { number: "01", title: "Evidence, not guesses", copy: "Every confirmed or unclear point can be traced to the request or a client answer.", icon: "⌕" },
  { number: "02", title: "Questions that adapt", copy: "Clarivo asks only what is still needed and remembers what the client has already said.", icon: "↗" },
  { number: "03", title: "Scope stays honest", copy: "Suggestions, missing decisions and approved requirements never get blended together.", icon: "◇" },
];

export default function App() {
  const [selectedModule, setSelectedModule] = useState(null);
  const [activeStage, setActiveStage] = useState(0);
  const [clientDescriptions, setClientDescriptions] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("clarivo-client-descriptions") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("clarivo-client-descriptions", JSON.stringify(clientDescriptions));
    } catch {
      // Keep the interface usable if local storage is unavailable.
    }
  }, [clientDescriptions]);

  const handleSaveDescription = (moduleId, description) => {
    setClientDescriptions((current) => ({ ...current, [moduleId]: description }));
  };

  const handleSelect = (id) => {
    const selected = modules.find((item) => item.id === id);
    if (selected) setSelectedModule(selected);
  };

  return (
    <main id="top">
      <header className="site-header">
        <BrandMark />
        <div className="header-divider" />
        <span className="event-label"><span className="event-code">{"</>"}</span> BUILTWITHBOLD</span>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#top">Experience</a>
          <a href="#modules">Modules</a>
          <a href="#principles">Principles</a>
        </nav>
        <a className="header-cta" href="#modules">Explore Clarivo <span>↗</span></a>
      </header>

      <section className="experience" id="experience">
        <div className="experience-sticky">
          <SignpostScene onSelect={handleSelect} onStageChange={setActiveStage} descriptions={clientDescriptions} onSaveDescription={handleSaveDescription} />
          <div className="scene-vignette" />
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-pulse" /> AI REQUIREMENT DISCOVERY PLATFORM</div>
            <h1>Every idea<br />needs a <em>clear</em><br />direction<span className="heading-period">.</span></h1>
            <p className="hero-description">From the first client message to a verified project brief. Explore the system that turns vague requests into clear decisions.</p>
            <div className="hero-actions">
              <a className="primary-button" href="#modules">Explore the modules <span>↗</span></a>
              <a className="quiet-button" href="#principles"><span className="play-icon">▶</span> Our approach</a>
            </div>
            <div className="hero-footnote"><span className="footnote-line" /> NO ASSUMPTIONS. JUST CLARITY.</div>
          </div>

          <button className="explore-pill" onClick={() => document.getElementById("modules")?.scrollIntoView({ behavior: "smooth" })}>
            Explore Clarivo modules <span className="pill-chevron">⌄</span>
          </button>

          <div className="scene-instruction">
            <span className="mouse-glyph">⌖</span>
            <span>DRAG TO ROTATE <b>·</b> HOVER TO ADD CLIENT DETAILS</span>
          </div>

          <div className="stage-readout">
            <span className="stage-number">0{Math.min(activeStage + 1, 5)}</span>
            <span className="stage-readout-line" />
            <span className="stage-name">{["DISCOVER", "CLARIFY", "ANALYZE", "VERIFY", "GENERATE"][Math.min(activeStage, 4)]}</span>
          </div>

          <div className="scroll-cue"><span /> SCROLL TO MOVE THROUGH THE SYSTEM</div>
        </div>
      </section>

      <section className="module-intro" id="modules">
        <div className="section-orbit orbit-one" />
        <div className="section-orbit orbit-two" />
        <div className="section-heading">
          <p className="section-kicker">THE CLARIVO SYSTEM / 01—09</p>
          <h2>Every sign points<br />somewhere <em>worth going.</em></h2>
          <p>Each module solves one part of requirement discovery. Select a sign in the 3D installation to inspect what it does.</p>
        </div>
        <div className="module-strip">
          {modules.slice(0, 6).map((module) => (
            <button className="module-chip" key={module.id} onClick={() => handleSelect(module.id)}>
              <span style={{ color: module.accent }}>{module.number}</span>
              {module.title}
              <b>↗</b>
            </button>
          ))}
        </div>
      </section>

      <section className="principles-section" id="principles">
        <div className="principles-head">
          <p className="section-kicker">BUILT ON A SIMPLE RULE</p>
          <h2>Clarity is a <em>process.</em></h2>
        </div>
        <div className="principle-grid">
          {featureCards.map((card) => (
            <article className="principle-card" key={card.number}>
              <div className="principle-top"><span>{card.number}</span><b>{card.icon}</b></div>
              <h3>{card.title}</h3>
              <p>{card.copy}</p>
              <div className="card-bottom-line" />
            </article>
          ))}
        </div>
        <div className="closing-line">
          <div>
            <p className="section-kicker">CLARIVO / PIXEL PAIR</p>
            <h2>Start with clarity.<br /><em>Build with confidence.</em></h2>
          </div>
          <a href="#top" className="back-to-top">Back to the experience <span>↑</span></a>
        </div>
      </section>

      <footer className="site-footer">
        <BrandMark />
        <span>CLARITY BEFORE CREATION.</span>
        <span>BUILTWITHBOLD · PIXEL PAIR</span>
      </footer>

      <ModuleModal module={selectedModule} onClose={() => setSelectedModule(null)} clientDescription={selectedModule ? clientDescriptions[selectedModule.id] || "" : ""} onSaveDescription={handleSaveDescription} />
    </main>
  );
}