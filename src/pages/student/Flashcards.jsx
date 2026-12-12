import { useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import useMaterials from "../../hooks/useMaterials";

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

function makeCards(notes) {
  const sentences = notes
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25)
    .slice(0, 30);

  return sentences.map((sentence, i) => {
    const definition = sentence.match(/^(.{3,60}?)\s+(is|are|means|refers to|was|were)\s+(.+)$/i);
    if (definition) {
      const plural = /^(are|were)$/i.test(definition[2]);
      return { id: i, front: `What ${plural ? "are" : "is"} ${definition[1]}?`, back: sentence };
    }
    const words = sentence.split(" ");
    let longest = 0;
    words.forEach((w, j) => { if (w.replace(/\W/g, "").length > words[longest].replace(/\W/g, "").length) longest = j; });
    return { id: i, front: sentence.replace(words[longest], "_____"), back: words[longest].replace(/[^\w-]/g, ""), hint: sentence };
  });
}

function Flashcards() {
  const { materials } = useMaterials();
  const [materialId, setMaterialId] = useState("");
  const [deck, setDeck] = useState([]);
  const [flipped, setFlipped] = useState(false);
  const [total, setTotal] = useState(0);
  const [started, setStarted] = useState(false);

  const start = (id) => {
    const material = materials.find((m) => m.id === id);
    const cards = material ? shuffle(makeCards(material.notes || "")) : [];
    setDeck(cards);
    setTotal(cards.length);
    setFlipped(false);
    setStarted(true);
  };

  const gotIt = () => { setDeck(deck.slice(1)); setFlipped(false); };
  const again = () => { setDeck([...deck.slice(1), deck[0]]); setFlipped(false); };

  if (materials.length === 0) {
    return (
      <section className="student-page">
        <EmptyState message="Flashcards are made from your notes. Save some study material first." action={{ to: "/student/material", label: "Add study material" }} />
        <Link to="/student/material" className="btn btn-primary">Go to Study Material</Link>
      </section>
    );
  }

  const card = deck[0];
  const done = total - deck.length;

  return (
    <section className="student-page">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">FLASHCARDS</p>
          <h2>Revise with flashcards</h2>
          <p>Pick a study material. StudyMate turns your notes into cards automatically.</p>
        </div>
      </div>

      <div className="glass-card class-form">
        <select value={materialId} onChange={(e) => { setMaterialId(e.target.value); setStarted(false); }} aria-label="Study material">
          <option value="">Choose study material</option>
          {materials.map((m) => <option key={m.id} value={m.id}>{m.subjectName} · {m.topicName}</option>)}
        </select>
        <button type="button" className="btn btn-primary" disabled={!materialId} onClick={() => start(materialId)}>Make flashcards</button>
      </div>

      {started && total === 0 && <p className="muted">These notes are too short to make cards. Add longer sentences to your material.</p>}

      {started && total > 0 && (card ? (
        <div className="flash-area">
          <p className="muted">{done} of {total} learned · {deck.length} left</p>
          <div className="progress-bar"><div className="progress-fill" style={{ width: `${(done / total) * 100}%` }} /></div>

          <div className={`flip-card ${flipped ? "is-flipped" : ""}`} onClick={() => setFlipped(!flipped)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setFlipped(!flipped)} aria-label="Flip card">
            <div className="flip-inner">
              <div className="flip-face flip-front"><p>{card.front}</p><small>Tap to flip</small></div>
              <div className="flip-face flip-back"><p>{card.back}</p>{card.hint && <small>{card.hint}</small>}</div>
            </div>
          </div>

          <div className="row-gap flash-actions">
            <button type="button" className="btn btn-outline" onClick={again}>🔁 Review again</button>
            <button type="button" className="btn btn-primary" onClick={gotIt}>✅ Got it</button>
          </div>
        </div>
      ) : (
        <div className="glass-card orb-card">
          <h2>🎉 Deck complete!</h2>
          <p className="muted">You learned all {total} cards.</p>
          <button type="button" className="btn btn-primary" onClick={() => start(materialId)}>Study again</button>
        </div>
      ))}
    </section>
  );
}

export default Flashcards;
