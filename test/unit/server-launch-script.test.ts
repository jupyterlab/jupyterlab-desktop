import { describe, expect, it, vi } from 'vitest';

vi.mock('../../src/main/config/settings', () => ({
  serverLaunchArgsDefault: [],
  serverLaunchArgsFixed: [],
  SettingType: {},
  userSettings: { resolvedWorkingDirectory: '/work' },
  WorkspaceSettings: vi.fn()
}));

vi.mock('../../src/main/env', () => ({
  condaEnvPathForCondaExePath: vi.fn(() => ''),
  getCondaPath: vi.fn(() => '')
}));

vi.mock('../../src/main/pythonenvdialog/pythonenvdialog', () => ({
  ManagePythonEnvironmentDialog: { Tab: { Settings: 'settings' } }
}));

import { buildWindowsCondaLaunchScript } from '../../src/main/server';

describe('buildWindowsCondaLaunchScript', () => {
  it('restores the working directory with popd instead of re-deriving it', () => {
    const script = buildWindowsCondaLaunchScript({
      parentDir: 'C:\\Users\\José\\miniconda3\\condabin',
      activateName: 'activate.bat',
      envPath: 'C:\\Users\\José\\miniconda3',
      isBaseCondaActivate: true,
      launchCmd: 'python -m jupyterlab'
    });

    // The script is written as UTF-8, so cmd.exe must read it as UTF-8
    // for non-ASCII paths to survive.
    expect(script).toContain('chcp 65001');
    expect(script).toContain('pushd "C:\\Users\\José\\miniconda3\\condabin"');
    expect(script).toContain('CALL activate.bat');
    expect(script).toContain(
      'CALL conda activate "C:\\Users\\José\\miniconda3"'
    );
    expect(script).toContain('popd');
    // The working directory itself is never written into the script:
    // the process already starts there, and popd returns to it.
    expect(script).not.toContain('cd /d');
    expect(script.indexOf('popd')).toBeLessThan(
      script.indexOf('CALL python -m jupyterlab')
    );
  });

  it('skips conda activate for a packed environment', () => {
    const script = buildWindowsCondaLaunchScript({
      parentDir: 'C:\\env\\condabin',
      activateName: 'activate.bat',
      envPath: 'C:\\env',
      isBaseCondaActivate: false,
      launchCmd: 'python -m jupyterlab'
    });

    expect(script).not.toContain('conda activate');
    expect(script).toContain('popd');
  });
});
