import { CSSProperties } from 'react';
import type { Candidate, Stage } from '../types';

export function CandidateCard({
  c,
  onMoveLeft,
  onMoveRight,
  dragging = false
}: {
  c: Candidate;
  onMoveLeft?: (c: Candidate) => void;
  onMoveRight?: (c: Candidate) => void;
  dragging?: boolean;
}) {
  const cls = ['card', dragging ? 'dragging' : ''].filter(Boolean).join(' ');
  return (
    <div className={cls} aria-label={`${c.name}, ${c.role}`}>
      <div className="row">
        <strong>{c.name}</strong>
        <span className="small">v{c.version}</span>
      </div>
      <div className="small">{c.role}</div>
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn" onClick={() => onMoveLeft?.(c)} aria-label="Move left">←</button>
        <span className="small">Pos {c.position}</span>
        <button className="btn" onClick={() => onMoveRight?.(c)} aria-label="Move right">→</button>
      </div>
    </div>
  );
}

export function leftOf(s: Stage): Stage | null {
  if (s === 'Applied') return null;
  if (s === 'Screen') return 'Applied';
  if (s === 'Interview') return 'Screen';
  if (s === 'Offer') return 'Interview';
  return null;
}

export function rightOf(s: Stage): Stage | null {
  if (s === 'Applied') return 'Screen';
  if (s === 'Screen') return 'Interview';
  if (s === 'Interview') return 'Offer';
  if (s === 'Offer') return null;
  return null;
}
