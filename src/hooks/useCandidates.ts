import { useQuery } from '@tanstack/react-query';
import type { Candidate, Stage } from '../types';

export function useCandidates(stage: Stage) {
  return useQuery<Candidate[]>({
    queryKey: ['candidates', stage],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?stage=${stage}`);
      if (!res.ok) throw new Error(`Failed to fetch ${stage}`);
      const data = await res.json();
      return data.items as Candidate[];
    }
  });
}
