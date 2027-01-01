import { afterEach, describe, expect, it, vi } from 'vitest';
import { JupyterApplication } from '../../src/main/app';
import { SessionWindow } from '../../src/main/sessionwindow/sessionwindow';

describe('new window action', () => {
  afterEach(() => vi.useRealTimers());

  it('creates the empty session immediately and warms the server pool after 500 ms', () => {
    vi.useFakeTimers();
    const application = Object.create(
      JupyterApplication.prototype
    ) as JupyterApplication;
    application.createNewEmptySession = vi.fn();
    application.createFreeServersIfNeeded = vi.fn();

    application.createNewWindow();

    expect(application.createNewEmptySession).toHaveBeenCalledTimes(1);
    expect(application.createFreeServersIfNeeded).not.toHaveBeenCalled();
    vi.advanceTimersByTime(499);
    expect(application.createFreeServersIfNeeded).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(application.createFreeServersIfNeeded).toHaveBeenCalledTimes(1);
  });

  it('keeps the titlebar menu on the same new window action', () => {
    const window = Object.create(SessionWindow.prototype);
    const createNewWindow = vi.fn();
    window._app = { createNewWindow };

    window._newWindow();

    expect(createNewWindow).toHaveBeenCalledTimes(1);
  });
});
