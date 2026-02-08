const { spawn } = require('child_process');

class ProcessManager {
  constructor() { this.currentProcess = null; this.logCallback = null; this.progressCallback = null; }
  setCallbacks(logCb, progressCb) { this.logCallback = logCb; this.progressCallback = progressCb; }
  execute(command, args = [], cwd = undefined) {
    return new Promise((resolve, reject) => {
      if (this.currentProcess) { try { this.currentProcess.kill(); } catch(e){} }
      this.currentProcess = spawn(command, args, { cwd, shell: true, env: process.env });
      this.currentProcess.stdout.on('data', (data) => {
        const log = data.toString('utf8');
        this.logCallback && this.logCallback(log);
        const m = log.match(/(\d+)%/);
        if (m) this.progressCallback && this.progressCallback(Number(m[1]));
      });
      this.currentProcess.stderr.on('data', (data) => { this.logCallback && this.logCallback('[ERR] ' + data.toString('utf8')); });
      this.currentProcess.on('exit', (code) => {
        this.currentProcess = null;
        if (code === 0) { this.logCallback && this.logCallback('[INFO] 进程完成'); resolve(code); }
        else { this.logCallback && this.logCallback('[ERROR] 退出码 ' + code); reject(new Error('退出码 ' + code)); }
      });
      this.currentProcess.on('error', (err) => { this.currentProcess = null; this.logCallback && this.logCallback('[ERROR] ' + err.message); reject(err); });
    });
  }
  killCurrentProcess() { if (this.currentProcess) { try { this.currentProcess.kill(); } catch(e){} this.currentProcess = null; this.logCallback && this.logCallback('[INFO] 已终止'); } }
}

module.exports = new ProcessManager();
