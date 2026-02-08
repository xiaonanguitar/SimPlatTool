const fs = require('fs').promises;
const path = require('path');
const { app } = require('electron');

class ToolManager {
  constructor() {
    this.pluginsDir = path.join(app.getAppPath(), 'plugins');
    this.tools = new Map();
  }

  async init() { await this.scanPlugins(); return this.tools; }

  async scanPlugins() {
    try {
      const dirs = await fs.readdir(this.pluginsDir, { withFileTypes: true });
      for (const dir of dirs) {
        if (dir.isDirectory()) await this.loadPlugin(dir.name);
      }
    } catch (err) {
      console.warn('scanPlugins error', err.message);
    }
  }

  async loadPlugin(pluginName) {
    try {
      const pluginDir = path.join(this.pluginsDir, pluginName);
      const pluginPkg = require(path.join(pluginDir, 'package.json'));
      const pluginSchema = require(path.join(pluginDir, 'config-schema.json'));
      const pluginApi = require(path.join(pluginDir, pluginPkg.main || 'index.js'));
      const requiredMethods = ['validateConfig', 'generateCommand', 'parseResult'];
      const hasAll = requiredMethods.every(m => typeof pluginApi[m] === 'function');
      if (!hasAll) { console.error(`插件${pluginName}缺少必需接口`); return; }
      this.tools.set(pluginName, { meta: pluginPkg, schema: pluginSchema, api: pluginApi });
    } catch (err) { console.error('loadPlugin error', err.message); }
  }

  getTool(name) { return this.tools.get(name); }
  getAllTools() { return Array.from(this.tools.values()).map(t => ({ name: t.meta.name, displayName: t.meta.displayName, icon: t.meta.icon, status: t.meta.status })); }
}

module.exports = new ToolManager();
