const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  notes: {
    getAll:  ()     => ipcRenderer.invoke('notes:getAll'),
    create:  (data) => ipcRenderer.invoke('notes:create', data),
    update:  (data) => ipcRenderer.invoke('notes:update', data),
    delete:  (id)   => ipcRenderer.invoke('notes:delete', id),
  },
  panel: {
    toggle: ()  => ipcRenderer.send('panel:toggle'),
    close:  ()  => ipcRenderer.send('panel:close'),
  },
  window: {
    move: (delta) => ipcRenderer.send('window:move', delta),
  },
});
