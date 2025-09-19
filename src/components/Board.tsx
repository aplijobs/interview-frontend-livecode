import { AllStages, type Stage } from '../types';
import { StageColumn } from './StageColumn';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export function Board() {
  // Stages are constant in this mock; this demonstrates how you'd fetch them if needed.
  const stagesQuery = useQuery({
    queryKey: ['stages'],
    queryFn: async (): Promise<Stage[]> => {
      const res = await fetch('/api/stages');
      if (!res.ok) throw new Error('Failed to load stages');
      return res.json();
    },
    initialData: AllStages
  });

  return (
    <div className="board" role="list">
      {stagesQuery.data.map((s) => (
        <StageColumn key={s} stage={s} />
      ))}
    </div>
  );
}
