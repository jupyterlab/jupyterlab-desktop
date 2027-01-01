import { describe, expect, it, vi } from 'vitest';
import type { Menu } from 'electron';
import { addMacNewWindowMenuItem } from '../../src/main/applicationmenu';

interface IFakeMenuItem {
  role?: string;
  id?: string;
  label?: string;
  accelerator?: string;
  enabled?: boolean;
  click?: () => void;
  submenu?: IFakeMenu;
}

interface IFakeMenu {
  items: IFakeMenuItem[];
  insert: (index: number, item: IFakeMenuItem) => void;
}

function makeMenu(items: IFakeMenuItem[]): IFakeMenu {
  return {
    items,
    insert(index, item) {
      items.splice(index, 0, item);
    }
  };
}

function nativeMenu(menu?: IFakeMenu): Menu {
  return (menu as unknown) as Menu;
}

describe('macOS New Window application menu', () => {
  it('inserts one New Window action into the File submenu without changing Close Window', () => {
    const close = { role: 'close', label: 'Close Window' };
    const file = makeMenu([close]);
    const view = makeMenu([{ role: 'togglefullscreen' }]);
    const menu = makeMenu([
      { role: 'viewmenu', label: 'View', submenu: view },
      { role: 'filemenu', label: 'Datei', submenu: file }
    ]);
    let application: { createNewWindow: () => void };
    const getApplication = vi.fn(() => application);
    const item = addMacNewWindowMenuItem(
      nativeMenu(menu),
      getApplication,
      'darwin'
    );
    addMacNewWindowMenuItem(nativeMenu(menu), getApplication, 'darwin');

    expect(file.items.map(item => item.label)).toEqual([
      'New Window',
      'Close Window'
    ]);
    expect(file.items[1]).toBe(close);
    expect(view.items).toEqual([{ role: 'togglefullscreen' }]);
    expect(file.items[0].accelerator).toBeUndefined();
    expect(getApplication).not.toHaveBeenCalled();

    const createNewWindow = vi.fn();
    application = { createNewWindow };
    item.enabled = true;
    file.items[0].click();
    expect(createNewWindow).toHaveBeenCalledTimes(1);
  });

  it('disables the native item until the application is constructed', () => {
    const file = makeMenu([]);
    const menu = makeMenu([{ role: 'filemenu', submenu: file }]);
    const createNewWindow = vi.fn();
    let application: { createNewWindow: () => void };
    const getApplication = vi.fn(() => application);

    const item = addMacNewWindowMenuItem(
      nativeMenu(menu),
      getApplication,
      'darwin'
    );
    expect(file.items[0].enabled).toBe(false);
    expect(item).toBe(file.items[0]);
    expect(
      addMacNewWindowMenuItem(nativeMenu(menu), getApplication, 'darwin')
    ).toBe(item);
    expect(getApplication).not.toHaveBeenCalled();
    expect(createNewWindow).not.toHaveBeenCalled();

    // The ready handler enables the existing item after constructing the app.
    application = { createNewWindow };
    item.enabled = true;
    expect(file.items[0].enabled).toBe(true);
    expect(createNewWindow).not.toHaveBeenCalled();
    file.items[0].click();
    expect(createNewWindow).toHaveBeenCalledTimes(1);
  });

  it.each(['linux', 'win32'] as const)(
    'does not change the application menu on %s',
    platform => {
      const quit = { role: 'quit', label: 'Quit' };
      const submenu = makeMenu([quit]);
      const menu = makeMenu([{ role: 'filemenu', submenu }]);
      const getApplication = vi.fn();
      addMacNewWindowMenuItem(nativeMenu(menu), getApplication, platform);
      expect(submenu.items).toEqual([quit]);
      expect(getApplication).not.toHaveBeenCalled();
    }
  );

  it('does not throw when the application menu or File submenu is absent', () => {
    const getApplication = vi.fn();
    expect(() =>
      addMacNewWindowMenuItem(undefined, getApplication, 'darwin')
    ).not.toThrow();
    expect(() =>
      addMacNewWindowMenuItem(
        nativeMenu(makeMenu([{ role: 'viewmenu' }])),
        getApplication,
        'darwin'
      )
    ).not.toThrow();
    expect(() =>
      addMacNewWindowMenuItem(
        nativeMenu(makeMenu([{ role: 'filemenu' }])),
        getApplication,
        'darwin'
      )
    ).not.toThrow();
    expect(getApplication).not.toHaveBeenCalled();
  });
});
