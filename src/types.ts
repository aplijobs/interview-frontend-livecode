export type Stage = 'Applied' | 'Screen' | 'Interview' | 'Offer';

export interface Candidate {
  id: string;
  name: string;
  role: string;
  stage: Stage;
  position: number; // index within stage
  version: number; // incremented on each successful write
  updatedAt: number;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}

export const AllStages: Stage[] = ['Applied', 'Screen', 'Interview', 'Offer'];
