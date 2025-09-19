import type { Candidate, Stage, Paginated } from '../types';
import { AllStages } from '../types';

// In-memory DB
type DB = Record<Stage, Candidate[]>;

const names = [
  'Ana','Bruno','Carla','Diego','Elena','Fabio','Gabriela','Hugo','Irene','Javier','Karen','Luis','María','Nico','Olivia','Pablo','Quintín','Raquel','Sofía','Tomás','Uriel','Valeria','Wendy','Ximena','Yago','Zoe'
];
const roles = ['Frontend','Backend','Fullstack','Data','QA','DevOps','Mobile','Product','Design'];

function seededRandom(seed: number) {
  let x = Math.sin(seed) * 10000;
  return () => {
    x = Math.sin(x) * 10000;
    return x - Math.floor(x);
  };
}

const rand = seededRandom(42);

function pick<T>(arr: T[]) {
  return arr[Math.floor(rand() * arr.length)];
}

function makeId(i: number) {
  return `cand_${i.toString(36)}_${Math.floor(rand()*1e6).toString(36)}`;
}

function seedDB(countPerStage = 60): DB {
  const db: DB = {
    Applied: [], Screen: [], Interview: [], Offer: []
  };
  AllStages.forEach((stage, sIdx) => {
    for (let i=0; i<countPerStage; i++) {
      const id = makeId(sIdx*countPerStage + i + 1);
      db[stage].push({
        id,
        name: `${pick(names)} ${String.fromCharCode(65 + (i % 26))}.`,
        role: `${pick(roles)} Engineer`,
        stage,
        position: i,
        version: 1,
        updatedAt: Date.now() - Math.floor(rand()*1e9)
      });
    }
  });
  return db;
}

let DB_STATE: DB = seedDB();

function delay(min=100, max=800) {
  const ms = Math.floor(min + rand() * (max - min));
  return new Promise(res => setTimeout(res, ms));
}

function maybe(prob: number) {
  return rand() < prob;
}

function paginate<T>(items: T[], cursor: string | null, pageSize=50): { slice: T[]; nextCursor: string | null } {
  const offset = cursor ? parseInt(cursor, 10) : 0;
  const slice = items.slice(offset, offset + pageSize);
  const nextCursor = (offset + pageSize) < items.length ? String(offset + pageSize) : null;
  return { slice, nextCursor };
}

export async function apiGetStages(): Promise<Stage[]> {
  await delay();
  return [...AllStages];
}

export async function apiGetCandidates(stage: Stage, cursor: string | null = null): Promise<Paginated<Candidate>> {
  await delay();
  // 10% random failure
  if (maybe(0.1)) {
    const err: any = new Error('Random server error');
    err.status = 500;
    throw err;
  }
  const list = DB_STATE[stage].slice().sort((a,b) => a.position - b.position);
  const { slice, nextCursor } = paginate(list, cursor);
  return { items: slice, nextCursor };
}

export interface MovePayload {
  fromStage: Stage;
  toStage: Stage;
  position: number;
  version: number;
}

export async function apiMoveCandidate(id: string, body: MovePayload): Promise<Candidate> {
  await delay();
  // Random failure
  if (maybe(0.1)) {
    const err: any = new Error('Server exploded');
    err.status = 500;
    throw err;
  }

  // Find the candidate in fromStage
  const fromList = DB_STATE[body.fromStage];
  const idx = fromList.findIndex(c => c.id === id);
  if (idx === -1) {
    const err: any = new Error('Not found');
    err.status = 404;
    throw err;
  }
  const current = fromList[idx];

  // Introduce occasional "external change" to force a 409
  if (maybe(0.15)) {
    current.version += 1; // someone else changed it
    current.updatedAt = Date.now();
  }

  // Version check (conflict)
  if (current.version !== body.version) {
    const err: any = new Error('conflict');
    err.status = 409;
    (err as any).current = { ...current };
    throw err;
  }

  // Remove from old list
  fromList.splice(idx, 1);
  fromList.forEach((c, i) => { c.position = i; });

  // Insert into new list
  const toList = DB_STATE[body.toStage];
  const pos = Math.min(Math.max(body.position, 0), toList.length);
  const moved: Candidate = { ...current, stage: body.toStage, position: pos, version: current.version + 1, updatedAt: Date.now() };
  toList.splice(pos, 0, moved);
  toList.forEach((c, i) => { c.position = i; });

  return moved;
}

// Literal "fetch" endpoints for candidates preferring fetch over helper functions
export function installMockFetch() {
  const orig = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : (input as Request).url;
    const method = (init?.method || 'GET').toUpperCase();
    const u = new URL(url, window.location.origin);
    if (!u.pathname.startsWith('/api/')) {
      return orig(input, init);
    }
    try {
      if (u.pathname === '/api/stages' && method === 'GET') {
        const data = await apiGetStages();
        return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.pathname === '/api/candidates' && method === 'GET') {
        const stage = u.searchParams.get('stage') as Stage | null;
        const cursor = u.searchParams.get('cursor');
        if (!stage) return new Response(JSON.stringify({ error: 'stage required' }), { status: 400 });
        const data = await apiGetCandidates(stage, cursor);
        return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      const match = u.pathname.match(/^\/api\/candidates\/([^/]+)\/move$/);
      if (match && method === 'PATCH') {
        const id = match[1];
        const text = init?.body ? String(init.body) : '{}';
        const body = JSON.parse(text);
        const cand = await apiMoveCandidate(id, body);
        return new Response(JSON.stringify(cand), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response(JSON.stringify({ error: 'not found' }), { status: 404 });
    } catch (err: any) {
      const status = err?.status || 500;
      const payload: any = { message: err?.message || 'error' };
      if (status === 409 && err?.current) payload.current = err.current;
      return new Response(JSON.stringify(payload), { status, headers: { 'Content-Type': 'application/json' } });
    }
  };
}
