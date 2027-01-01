// Copyright (c) Jupyter Development Team.
// Distributed under the terms of the Modified BSD License.

import { MenuItem } from 'electron';
import type { Menu } from 'electron';

const newWindowMenuId = 'jlab-new-window';

/** Add the window action to the native File menu, which is visible on macOS. */
export function addMacNewWindowMenuItem(
  menu: Menu | undefined,
  getApplication: () => { createNewWindow(): void } | undefined,
  platform: NodeJS.Platform = process.platform
): MenuItem | undefined {
  if (platform !== 'darwin') {
    return;
  }

  const fileMenu = menu?.items.find(
    item => item.role?.toLowerCase() === 'filemenu'
  )?.submenu;
  if (!fileMenu) {
    return;
  }
  const existingItem = fileMenu.items.find(item => item.id === newWindowMenuId);
  if (existingItem) {
    return existingItem;
  }

  const item = new MenuItem({
    id: newWindowMenuId,
    label: 'New Window',
    // The menu is configured before JupyterApplication is constructed.
    enabled: false,
    click: () => getApplication()?.createNewWindow()
  });
  fileMenu.insert(0, item);
  return item;
}
