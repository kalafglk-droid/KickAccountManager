'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kam', {
  act: (name, data) => ipcRenderer.invoke('act', name, data),
  detect: () => ipcRenderer.invoke('detect'),
  layout: panes => ipcRenderer.send('layout', panes),
  onState: fn => ipcRenderer.on('state', (_e, s) => fn(s)),
  onStatus: fn => ipcRenderer.on('status', (_e, s) => fn(s))
});
