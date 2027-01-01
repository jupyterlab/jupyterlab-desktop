// Single source of truth for the mocked `electron` module.
// Aliased in vitest.config so BOTH `import ... from 'electron'` (ESM) and
// `require('electron')` (used by the preload scripts) resolve here to the same
// vi.fn instances. Native require would otherwise return the electron binary
// path string and bypass vi.mock, leaving preload code untestable.
import { vi } from 'vitest';
import { tmpdir } from 'os';
import { join } from 'path';

const userDataPath = join(tmpdir(), 'jlab-test-userdata');

export const app = {
  on: vi.fn(),
  getPath: vi.fn((name: string) => join(userDataPath, name)),
  getVersion: vi.fn(() => '4.4.7'),
  getName: vi.fn(() => 'JupyterLab'),
  getAppPath: vi.fn(() => '/opt/JupyterLab/resources/app'),
  isPackaged: false,
  whenReady: vi.fn(() => Promise.resolve())
};

export const ipcMain = {
  on: vi.fn(),
  handle: vi.fn(),
  removeHandler: vi.fn(),
  removeListener: vi.fn(),
  removeAllListeners: vi.fn(),
  emit: vi.fn()
};

export const ipcRenderer = {
  invoke: vi.fn(),
  send: vi.fn(),
  on: vi.fn(),
  removeListener: vi.fn()
};

export const contextBridge = {
  exposeInMainWorld: vi.fn()
};

export const dialog = {
  showOpenDialog: vi.fn(),
  showMessageBox: vi.fn(),
  showMessageBoxSync: vi.fn(() => 0)
};

export const MenuItem = vi
  .fn()
  .mockImplementation(function (options: Record<string, unknown>) {
    return { enabled: true, ...options };
  });

export const BrowserWindow = vi.fn().mockImplementation(() => ({
  loadURL: vi.fn(),
  webContents: { send: vi.fn(), on: vi.fn() },
  on: vi.fn(),
  once: vi.fn(),
  show: vi.fn(),
  close: vi.fn(),
  isDestroyed: vi.fn(() => false)
}));

export const shell = { openExternal: vi.fn(), openPath: vi.fn() };

export const net = { fetch: vi.fn() };

export const nativeTheme = { shouldUseDarkColors: false };

export const safeStorage = {
  isAsyncEncryptionAvailable: vi.fn(() => Promise.resolve(true)),
  getSelectedStorageBackend: vi.fn(() => 'gnome_libsecret'),
  encryptStringAsync: vi.fn((value: string) =>
    Promise.resolve(Buffer.from(value))
  ),
  decryptStringAsync: vi.fn((value: Buffer) =>
    Promise.resolve({ result: value.toString(), shouldReEncrypt: false })
  )
};

// One shared fake for every partition, so a test can assert which partitions a
// caller asked to clear by reading `session.fromPartition` calls.
const partitionSession = {
  clearCache: vi.fn(() => Promise.resolve()),
  clearAuthCache: vi.fn(() => Promise.resolve()),
  clearStorageData: vi.fn(() => Promise.resolve()),
  flushStorageData: vi.fn(() => Promise.resolve())
};

export const session = {
  fromPartition: vi.fn((_partition: string) => partitionSession),
  defaultSession: partitionSession
};

export const screen = {
  getPrimaryDisplay: vi.fn(() => ({
    workAreaSize: { width: 1920, height: 1080 }
  }))
};
