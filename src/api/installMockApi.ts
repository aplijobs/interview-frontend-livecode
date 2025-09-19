import { installMockFetch } from './mockApi';

export function installMockApi() {
  installMockFetch();
  if (import.meta.env.DEV) {
    console.log('%c[Mock API] installed', 'color:#4ea1ff');
  }
}
