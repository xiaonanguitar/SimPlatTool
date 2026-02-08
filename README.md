# SimPlatTool - 仿真工具箱示例

本项目为 Electron + Vue3 + Vite 的仿真工具箱（Toolbox）参考实现骨架，包含主进程服务、预加载、安全 IPC、渲染端示例组件以及两个示例插件（hypermesh, matlab）。

快速运行（仅示例，需在 Windows 上安装 Node.js）：

```powershell
cd e:\Code\SimPlatTool\renderer
npm install
npm run dev
# 在另一个终端运行 electron（或使用项目脚本并行启动）
```

插件放在 `plugins/` 目录，每个插件包含 `package.json`、`config-schema.json`、`index.js` 三项。
