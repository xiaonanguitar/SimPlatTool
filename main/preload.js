const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronToolbox', {
  getAllTools: () => ipcRenderer.invoke('toolbox-get-all-tools'),
  getToolSchema: (pluginName) => ipcRenderer.invoke('toolbox-get-tool-schema', pluginName),
  validateConfig: (pluginName, config) => ipcRenderer.invoke('toolbox-validate-config', pluginName, config),
  executeSimulation: (pluginName, config) => ipcRenderer.invoke('toolbox-execute-simulation', pluginName, config),
  executePipeline: (instances) => ipcRenderer.invoke('toolbox-execute-pipeline', instances),
  killProcess: () => ipcRenderer.invoke('toolbox-kill-process'),
  checkPath: (p, type) => ipcRenderer.invoke('toolbox-check-path', p, type),
  onLogUpdate: (cb) => ipcRenderer.on('toolbox-log-update', (_, log) => cb(log)),
  onProgressUpdate: (cb) => ipcRenderer.on('toolbox-progress-update', (_, progress) => cb(progress)),
  registerCallbacks: () => ipcRenderer.send('toolbox-set-callbacks'),
  // Persistence APIs
  getSavedConfigs: () => ipcRenderer.invoke('toolbox-get-saved-configs'),
  saveConfigs: (instances) => ipcRenderer.invoke('toolbox-save-configs', instances)
});
