const path = require('path');
const fs = require('fs');
exports.validateConfig = async (config) => {
  const errs = [];
  if (!config.inputFile || !fs.existsSync(config.inputFile)) errs.push({ field:'inputFile', message:'输入文件不存在' });
  if (!config.outputDir) errs.push({ field:'outputDir', message:'请指定输出目录' });
  return errs;
};
exports.generateCommand = async (config) => {
  const exe = config.execPath || path.join(process.env.HYPERMESH_INSTALL_PATH || '', 'bin', 'hypermesh.exe');
  const args = ['-b', config.inputFile, '-o', config.outputDir].concat((config.solverArgs||'').split(' ').filter(Boolean));
  return { command: exe, args, cwd: config.outputDir };
};
exports.parseResult = async (outputDir) => {
  const out = path.join(outputDir, 'result.log');
  if (!fs.existsSync(out)) return { success:false, message:'未找到 result.log' };
  const txt = fs.readFileSync(out,'utf8');
  return { success:true, message:'完成', data:{ outputDir, resultFiles:[out], summary: txt.slice(0,1000) } };
};
