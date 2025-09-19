import { useCandidates } from '../hooks/useCandidates';
import type { Stage } from '../types';
import { CandidateCard, leftOf, rightOf } from './CandidateCard';
import { useMoveCandidate } from '../hooks/useMoveCandidate';

export function StageColumn({ stage }: { stage: Stage }) {
  const { data, isLoading, isError, error } = useCandidates(stage);
  const move = useMoveCandidate();

  return (
    <section className="column" aria-labelledby={`h-${stage}`}>
      <h3 id={`h-${stage}`}>{stage}</h3>
      {isLoading && <div className="small">Loading…</div>}
      {isError && <div className="small" role="alert">Error: {(error as Error).message}</div>}
      {!isLoading && !isError && data?.length === 0 && <div className="small">Empty</div>}

      {/* List */}
      {data?.map((c) => (
        <CandidateCard
          key={c.id}
          c={c}
          onMoveLeft={(c) => {
            const to = leftOf(c.stage);
            if (!to) return;
            move.mutate({ id: c.id, fromStage: c.stage, toStage: to, position: 9999, version: c.version });
          }}
          onMoveRight={(c) => {
            const to = rightOf(c.stage);
            if (!to) return;
            move.mutate({ id: c.id, fromStage: c.stage, toStage: to, position: 9999, version: c.version });
          }}
        />
      ))}
    </section>
  );
}
