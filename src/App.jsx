import { useState } from "react";
import SignpostScene from "./components/SignpostScene.jsx";
import { modules } from "./data/modules.js";

function BrandMark() {
  return (
    <a className="brand" href="#top" aria-label="Clarivo home">
      <span className="brand-symbol"><i /><i /><i /></span>
      <span className="brand-word">CLARIVO</span>
    </a>
  );
}

function ModuleModal({ module, onClose }) {
  if (!module) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="module-modal" role="dialog" aria-modal="true" aria-labelledby="module-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Close module details">×</button>
        <div className="modal-kicker"><span className="live-dot" /> CLARIVO WORKSPACE / {module.number}</div>
        <div className="modal-icon" style={{ "--module-accent": module.accent }}>{module.icon}</div>
        <p className="modal-eyebrow">{module.eyebrow}</p>
        <h2 id="module-modal-title">{module.title}<span>.</span></h2>
        <p className="modal-description">{module.detail}</p>
        <div className="modal-footer">
          <span>CLARITY BEFORE CREATION</span>
          <button className="modal-done" onClick={onClose}>Back to signpost <span>↗</span></button>
        </div>
      </section>
    </div>
  );
}

const quickZones = [
  { label: "REQUIREMENTS", number: "01", moduleId: "requirement-map" },
  { label: "CLIENT ZONE", number: "02", moduleId: "approval-centre" },
  { label: "SCOPE LAB", number: "03", moduleId: "scope-lab" },
  { label: "BRIEF STUDIO", number: "04", moduleId: "revision-zone" }
];

export default function App() {
  const [selectedModule, setSelectedModule] = useState(null);
  const [zonesOpen, setZonesOpen] = useState(false);

  const handleSelect = (id) => {
    const selected = modules.find((item) => item.id === id);
    if (selected) {
      setSelectedModule(selected);
      setZonesOpen(false);
    }
  };

  return (
    <main className="clarivo-shell" id="top">
      <section className="installation" aria-label="Interactive Clarivo signpost">
        <SignpostScene onSelect={handleSelect} />
        <header className="floating-header">
          <BrandMark />
          <span className="header-divider" />
          <div className="zone-picker-wrap">
            <button className="zone-picker" onClick={() => setZonesOpen((open) => !open)} aria-expanded={zonesOpen}>
              All 8 zones <span className="picker-chevron">⌄</span>
            </button>
            {zonesOpen && (
              <div className="zone-menu">
                {modules.map((module) => (
                  <button key={module.id} onClick={() => handleSelect(module.id)}>
                    <span>{module.number}</span>{module.title}<b>↗</b>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="header-divider header-divider-last" />
          <button className="header-cta" onClick={() => handleSelect("assessment-hub")}>OPEN DEMO <span>↗</span></button>
        </header>

        <div className="rotation-hint">
          <span className="rotation-orbit">↻</span>
          DRAG TO ROTATE <i /> HOVER TO INSPECT <i /> CLICK A SIGN
        </div>

        <nav className="bottom-dock" aria-label="Quick workspace navigation">
          {quickZones.map((zone) => (
            <button key={zone.moduleId} onClick={() => handleSelect(zone.moduleId)}>
              <strong>{zone.number}</strong><span>{zone.label}</span>
            </button>
          ))}
        </nav>
      </section>
      <ModuleModal module={selectedModule} onClose={() => setSelectedModule(null)} />
    </main>
  );
}