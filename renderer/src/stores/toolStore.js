import { defineStore } from 'pinia';
import { v4 as uuidv4 } from 'uuid';

export const useToolStore = defineStore('tool', {
  state: () => ({ tools: [], instances: [], activeInstanceId: null, logList: [], progress: 0 }),
  getters: {
    activeInstance: (state) => state.instances.find(i => i.id === state.activeInstanceId)
  },
  actions: {
    async init() {
      try {
        const saved = await window.electronToolbox.getSavedConfigs();
        if (saved && Array.isArray(saved)) {
          this.instances = saved;
          if (!this.activeInstanceId && this.instances.length) this.activeInstanceId = this.instances[0].id;
        }
      } catch (e) { console.warn('init load configs', e); }
    },
    async saveAll() {
      try {
        // create plain serializable copy to avoid sending Vue reactive proxies over IPC
        const plain = this.instances.map(i => ({
          id: i.id,
          pluginName: i.pluginName,
          config: JSON.parse(JSON.stringify(i.config || {})),
          displayName: i.displayName
        }));
        const res = await window.electronToolbox.saveConfigs(plain);
        console.log('saveConfigs response', res);
        if (!res || !res.success) console.warn('saveConfigs failed', res && res.message);
      } catch (e) { console.warn('save configs', e); }
    },
    addInstance(pluginName) {
      const id = uuidv4();
      const inst = { id, pluginName, config: {}, displayName: pluginName };
      this.instances.push(inst);
      this.activeInstanceId = id;
      this.saveAll();
    },
    updateConfig(id, config) { const i = this.instances.find(x=>x.id===id); if (i) { console.log('updateConfig', id, config); i.config = config; this.saveAll(); } },
    getSchema(pluginName) { return window.electronToolbox.getToolSchema(pluginName); },
    addLog(l) { this.logList.push(l); },
    setProgress(p) { this.progress = p; }
  }
});
