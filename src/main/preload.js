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
    open:   ()  => ipcRenderer.send('panel:open'),
    close:  ()  => ipcRenderer.send('panel:close'),
  },
  bubble: {
    toggle: () => ipcRenderer.send('bubble:toggle'),
    close:  () => ipcRenderer.send('bubble:close'),
    onOpen: (cb) => {
      ipcRenderer.removeAllListeners('bubble:open');
      ipcRenderer.on('bubble:open', (_, payload) => cb(payload));
    },
    onStateChange: (cb) => {
      ipcRenderer.removeAllListeners('bubble:stateChange');
      ipcRenderer.on('bubble:stateChange', (_, isOpen) => cb(isOpen));
    },
  },
  window: {
    move:        (delta) => ipcRenderer.send('window:move', delta),
    setPosition: (pos)   => ipcRenderer.send('window:setPosition', pos),
    getScreenInfo: ()    => ipcRenderer.invoke('screen:getInfo'),
  },
  prefs: {
    get:    ()       => ipcRenderer.invoke('prefs:get'),
    set:    (upd)    => ipcRenderer.send('prefs:set', upd),
    onUpdate: (cb)   => { ipcRenderer.removeAllListeners('prefs:update'); ipcRenderer.on('prefs:update', (_, p) => cb(p)); },
  },
});
