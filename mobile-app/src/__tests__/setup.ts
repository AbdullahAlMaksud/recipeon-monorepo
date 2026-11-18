import { mock } from 'bun:test';

(globalThis as any).__DEV__ = true;

mock.module('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: (obj: any) => obj.ios ?? obj.default,
  },
  AppState: {
    addEventListener: () => ({ remove: () => {} }),
  },
}));

mock.module('expo-constants', () => ({
  default: {
    expoConfig: {
      extra: {
        apiUrl: 'http://localhost:3000',
      },
    },
  },
}));

mock.module('expo-modules-core', () => ({
  EventEmitter: class EventEmitter {
    addListener() { return { remove: () => {} }; }
    removeListener() {}
    emit() {}
  },
  NativeModulesProxy: {},
  requireNativeModule: () => ({}),
  requireOptionalNativeModule: () => null,
}));

mock.module('expo-file-system/legacy', () => ({
  documentDirectory: '/data/user/0/com.patil/files/',
  getInfoAsync: async (uri: string) => ({ exists: false, isDirectory: false }),
  makeDirectoryAsync: async () => {},
  downloadAsync: async () => ({ status: 200 }),
  deleteAsync: async () => {},
  moveAsync: async () => {},
}));

mock.module('expo-sqlite', () => ({
  openDatabaseAsync: async () => {
    const { Database } = await import('bun:sqlite');
    const inMem = new Database(':memory:');
    return {
      execAsync: async (sql: string) => inMem.exec(sql),
      runAsync: async (sql: string, ...params: any[]) => {
        const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        const res = inMem.prepare(sql).run(...flat);
        return { lastInsertRowId: Number(res.lastInsertRowid), changes: res.changes };
      },
      getAllAsync: async (sql: string, ...params: any[]) => {
        const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        return inMem.prepare(sql).all(...flat);
      },
      getFirstAsync: async (sql: string, ...params: any[]) => {
        const flat = params.length === 1 && Array.isArray(params[0]) ? params[0] : params;
        return inMem.prepare(sql).get(...flat) ?? null;
      },
      withTransactionAsync: async (task: () => Promise<void>) => {
        inMem.run('BEGIN TRANSACTION;');
        try {
          await task();
          inMem.run('COMMIT;');
        } catch (e) {
          try {
            inMem.run('ROLLBACK;');
          } catch {}
          throw e;
        }
      },
    };
  },
}));

mock.module('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    default: {
      getItem: async (key: string) => store.get(key) || null,
      setItem: async (key: string, val: string) => {
        store.set(key, val);
      },
      removeItem: async (key: string) => {
        store.delete(key);
      },
      clear: async () => {
        store.clear();
      },
    },
  };
});
