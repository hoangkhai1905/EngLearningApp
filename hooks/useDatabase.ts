// hooks/useDatabase.ts
import Database from '@/database/db';
import { useEffect, useState } from 'react';

interface UseDatabaseReturn {
  isReady: boolean;
  error: Error | null;
  resetDatabase: () => Promise<void>;
}

/**
 * Hook khởi tạo và theo dõi trạng thái cơ sở dữ liệu SQLite
 * (Tương thích Expo SDK 54 - dùng openDatabaseAsync)
 */
export function useDatabase(): UseDatabaseReturn {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    (async () => {
      await initializeDatabase();
    })();
  }, []);

  const initializeDatabase = async () => {
    try {
      await Database.init(); 
      setIsReady(true);
      setError(null);
    } catch (err) {
      console.error('❌ Database initialization error:', err);
      setError(err as Error);
      setIsReady(false);
    }
  };

  const resetDatabase = async () => {
    try {
      setIsReady(false);
      await Database.reset(); 
      setIsReady(true);
      setError(null);
    } catch (err) {
      console.error('❌ Database reset error:', err);
      setError(err as Error);
    }
  };

  return { isReady, error, resetDatabase };
}
