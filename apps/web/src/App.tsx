import { useEffect } from 'react';
import { AppRouter } from './app/router';
import { useAuthStore } from './app/store/authStore';
import { refreshAccessToken } from './services/apiClient';

export function App() {
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const markInitialized = useAuthStore((s) => s.markInitialized);

  useEffect(() => {
    if (!isInitialized) {
      void refreshAccessToken().finally(() => {
        markInitialized();
      });
    }
  }, [isInitialized, markInitialized]);

  return <AppRouter />;
}

export default App;
