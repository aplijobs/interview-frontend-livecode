import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Candidate, Stage } from '../types';

export interface MoveVars {
  id: string;
  fromStage: Stage;
  toStage: Stage;
  position: number;
  version: number;
}

export function useMoveCandidate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: MoveVars) => {
      const res = await fetch(`/api/candidates/${vars.id}/move`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vars)
      });
      const json = await res.json();
      if (!res.ok) {
        const err: any = new Error(json?.message || 'move failed');
        err.status = res.status;
        err.payload = json;
        throw err;
      }
      return json as Candidate;
    },
    // TODO: Implement optimistic update + rollback + refetch
    onMutate: async (vars: MoveVars) => {
      // Cancel queries for affected stages
      await Promise.all([
        qc.cancelQueries({ queryKey: ['candidates', vars.fromStage] }),
        qc.cancelQueries({ queryKey: ['candidates', vars.toStage] })
      ]);

      // Snapshot previous data
      const prevFrom = qc.getQueryData<Candidate[]>(['candidates', vars.fromStage]) || [];
      const prevTo = qc.getQueryData<Candidate[]>(['candidates', vars.toStage]) || [];

      // Find the candidate and remove from fromStage immutably
      const cand = prevFrom.find(c => c.id === vars.id);
      if (!cand) return { prevFrom, prevTo };

      const fromNext = prevFrom.filter(c => c.id !== vars.id).map((c, i) => ({ ...c, position: i }));

      // Create a temp moved candidate with same version; server will bump it
      const moved: Candidate = { ...cand, stage: vars.toStage, position: vars.position };

      const toNext = (() => {
        const arr = prevTo.slice();
        const idx = Math.min(Math.max(vars.position, 0), arr.length);
        arr.splice(idx, 0, moved);
        return arr.map((c, i) => ({ ...c, position: i }));
      })();

      // Optimistically set lists
      qc.setQueryData<Candidate[]>(['candidates', vars.fromStage], fromNext);
      qc.setQueryData<Candidate[]>(['candidates', vars.toStage], toNext);

      return { prevFrom, prevTo };
    },
    onError: (_err, vars, ctx) => {
      // Rollback
      if (!ctx) return;
      const { prevFrom, prevTo } = ctx as any;
      qc.setQueryData(['candidates', vars.fromStage], prevFrom);
      qc.setQueryData(['candidates', vars.toStage], prevTo);
    },
    onSettled: (_data, _error, vars) => {
      // Always refetch to get server-truth versions/order
      qc.invalidateQueries({ queryKey: ['candidates', vars.fromStage] });
      qc.invalidateQueries({ queryKey: ['candidates', vars.toStage] });
    }
  });
}
