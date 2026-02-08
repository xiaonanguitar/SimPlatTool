const path = require('path');
const fs = require('fs');
exports.validateConfig = async (config) => {
  const errs = [];
  if (!config.mScript || !fs.existsSync(config.mScript)) errs.push({ field:'mScript', message:'m 文件不存在' });
  if (!config.outputDir) errs.push({ field:'outputDir', message:'请指定输出目录' });
  return errs;
};
exports.generateCommand = async (config) => {
  const matlabExe = config.execPath || path.join(process.env.MATLAB_INSTALL_PATH || '', 'bin', 'matlab.exe');
  const scriptCmd = `-r \"try; run('${config.mScript.replace(/\\/g,'\\\\')}'); catch e; disp(getReport(e)); exit(1); end; exit(0);\"`;
  const args = [scriptCmd].concat((config.args||'').split(' ').filter(Boolean));
  return { command: matlabExe, args, cwd: config.outputDir };
};
exports.parseResult = async (outputDir) => {
  const out = path.join(outputDir, 'matlab_output.log');
  if (!fs.existsSync(out)) return { success:false, message:'未找到 matlab_output.log' };
  const txt = fs.readFileSync(out,'utf8');
  return { success:true, message:'完成', data:{ outputDir, resultFiles:[out], summary: txt.slice(0,1000) } };
};
