import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Board } from './components/Board';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <header>
        <h2>Apli — ATS Pipeline (Live Code)</h2>
        <a className="btn" href="https://tanstack.com/query/latest" target="_blank" rel="noreferrer">React Query Docs</a>
      </header>
      <div className="container">
        <p className="small">Use keyboard arrows on cards to move, or implement DnD. Implement optimistic updates + rollback on conflict.</p>
        <Board />
      </div>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
