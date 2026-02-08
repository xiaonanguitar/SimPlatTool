const { ipcMain, app } = require('electron');
const ToolManager = require('../services/ToolManager');
const ProcessManager = require('../services/ProcessManager');
const fs = require('fs');
const path = require('path');

const initIpcMain = () => {
  ipcMain.handle('toolbox-get-all-tools', async () => ToolManager.getAllTools());
  ipcMain.handle('toolbox-get-tool-schema', async (_, pluginName) => { const t = ToolManager.getTool(pluginName); return t ? t.schema : null; });
  ipcMain.handle('toolbox-validate-config', async (_, pluginName, config) => { const t = ToolManager.getTool(pluginName); if (!t) return [{ field:'global', message:'工具不存在' }]; return await t.api.validateConfig(config); });
  ipcMain.handle('toolbox-execute-simulation', async (_, pluginName, config) => {
    try {
      const t = ToolManager.getTool(pluginName); if (!t) throw new Error('工具不存在');
      const { command, args, cwd } = await t.api.generateCommand(config);
      await ProcessManager.execute(command, args, cwd);
      const result = await t.api.parseResult(config.outputDir);
      return result;
    } catch (err) { return { success:false, message: err.message }; }
  });

  ipcMain.handle('toolbox-execute-pipeline', async (_, instances) => {
    const results = [];
    for (const inst of instances) {
      const t = ToolManager.getTool(inst.pluginName);
      if (!t) { results.push({ id: inst.id, success:false, message:'工具不存在' }); continue; }
      const errs = await t.api.validateConfig(inst.config);
      if (errs && errs.length) { results.push({ id:inst.id, success:false, message: errs[0].message }); continue; }
      const { command, args, cwd } = await t.api.generateCommand(inst.config);
      try { await ProcessManager.execute(command, args, cwd); const r = await t.api.parseResult(inst.config.outputDir); results.push({ id:inst.id, ...r }); }
      catch (e) { results.push({ id:inst.id, success:false, message: e.message }); break; }
    }
    return results;
  });

  ipcMain.handle('toolbox-kill-process', () => { ProcessManager.killCurrentProcess(); return { success:true }; });
  ipcMain.on('toolbox-set-callbacks', (event) => {
    ProcessManager.setCallbacks((log) => event.sender.send('toolbox-log-update', log), (p) => event.sender.send('toolbox-progress-update', p));
  });
  ipcMain.handle('toolbox-check-path', (_, p, type) => { if (type === 'file') return fs.existsSync(p); if (type === 'directory') return fs.existsSync(p) && fs.statSync(p).isDirectory(); return false; });
  // Persistence: save/load instances/configs to userData
  ipcMain.handle('toolbox-get-saved-configs', async () => {
    try {
      const cfgPath = path.join(app.getPath('userData'), 'configs.json');
      if (!fs.existsSync(cfgPath)) return null;
      const txt = fs.readFileSync(cfgPath, 'utf8');
      return JSON.parse(txt);
    } catch (e) { console.error('load configs error', e); return null; }
  });

  ipcMain.handle('toolbox-save-configs', async (_, instances) => {
    try {
      const cfgPath = path.join(app.getPath('userData'), 'configs.json');
      fs.writeFileSync(cfgPath, JSON.stringify(instances || [], null, 2), 'utf8');
      console.log('save configs to', cfgPath);
      return { success: true, path: cfgPath };
    } catch (e) { console.error('save configs error', e); return { success: false, message: e.message }; }
  });
};

module.exports = initIpcMain;
