# 架构说明 (ARCHITECTURE.md)

**概览**
- 项目是一个 Electron + Vite (Vue 3) 桌面应用，采用主进程（Electron）+ 渲染进程（Vite + Vue）架构。
- 插件式设计：`plugins/` 目录下每个插件按规范暴露 `config-schema.json` 与 `index.js`，可被主进程加载。

**目录结构（高层）**
- `main/`：Electron 主进程代码
  - `index.js`：应用入口，创建 BrowserWindow，加载渲染端并初始化 IPC。
  - `preload.js`：注入到渲染进程的桥接脚本，暴露安全的 API（例如 `window.electronToolbox`）。
  - `ipc/`：主进程的 IPC 处理器
    - `ipcMainHandler.js`：集中处理渲染端发起的请求与事件，映射到服务层。
    - `services/`：后端服务实现，例如 `ProcessManager.js`、`ToolManager.js`，实现插件生命周期、外部进程管理等。
- `plugins/`：可插拔工具，每个插件包含：
  - `config-schema.json`：JSON Schema，用于生成配置表单。
  - `index.js`：插件入口，实现工具功能的主逻辑或元数据注册。
- `renderer/`：前端（Vue + Vite）
  - `src/`：源码
    - `main.js`：创建 Vue 应用，挂载 Pinia、ElementPlus 等。
    - `App.vue`：应用主布局，包含侧栏工具箱、配置面板与执行面板。
    - `components/`：UI 组件集合
      - `ToolboxPanel.vue`：展示可用工具/插件，允许添加实例。
      - `ConfigPanel.vue`：显示当前实例配置表单（使用本地 `JsonSchemaForm` 组件替代原有第三方库）。
      - `ExecutePanel.vue`：展示运行/输出/日志。
      - `JsonSchemaForm/`：本地实现的 JSON Schema 渲染组件（参见 `renderer/src/components/JsonSchemaForm/JsonSchemaForm.vue`）。
    - `stores/`：Pinia 状态管理
      - `toolStore.js`：管理工具实例、配置、活动实例与日志（示例：使用 `uuid` 生成实例 ID，并通过 `window.electronToolbox` 获取插件 schema）。
  - `vite.config.js`：Vite 配置（启用了 `@vitejs/plugin-vue`）。

**IPC 与安全边界**
- 主进程通过 `preload.js` 将受限 API 暴露给渲染进程（例如 `window.electronToolbox.getToolSchema(pluginName)`）。
- 所有渲染侧用户输入在发送给主进程前，应在渲染端做基础校验；主进程在执行外部进程或文件系统操作前应再次验证。

**插件加载流程（简要）**
1. 主进程启动时扫描 `plugins/` 目录。
2. 对于每个插件，读取 `config-schema.json`（JSON Schema）并存储到可访问的注册表。
3. 渲染端通过 IPC 请求获取某插件的 schema（`getToolSchema`），用于渲染配置表单。
4. 当用户在渲染端发起执行某实例操作时，渲染端通过 IPC 将参数传给主进程，由 `ToolManager` 执行（可能启动外部进程）。

**关键实现点**
- `ProcessManager.js`：负责启动/停止外部进程、收集 stdout/stderr 并通过 IPC 将输出回传到渲染端。
- `ToolManager.js`：封装插件的运行逻辑与生命周期，调用 `ProcessManager` 执行实际命令。
- `ipcMainHandler.js`：把渲染端的请求路由到服务并统一错误处理与权限检查。
- `preload.js`：只暴露必要的、安全的 API，例如：
  - `getToolSchema(pluginName)`
  - `runTool(instanceId, args)`
  - `onLog(callback)` （事件订阅）

**渲染端要点**
- 使用 `Pinia` 管理应用状态（实例列表、当前配置、日志、进度）。
- `JsonSchemaForm`：本地实现，支持基本类型（string/number/enum）、v-model 双向绑定、提交/重置事件；可以扩展以支持 `required`、嵌套对象与数组。
- 主要组件交互：
  - `ToolboxPanel` 添加实例 → `toolStore.addInstance(pluginName)`。
  - `ConfigPanel` 读取 schema（通过 `toolStore.getSchema`，该方法委托给 `window.electronToolbox`）并渲染 `JsonSchemaForm`。
  - `ExecutePanel` 发起运行并显示日志（通过 IPC 订阅主进程的日志事件）。

**扩展与贡献点**
- 添加新插件：在 `plugins/<name>/` 下放置 `config-schema.json` 与 `index.js`，主进程会在启动或按需重新扫描时加载。
- 增强表单：将 `JsonSchemaForm` 扩展以支持验证 (`required`, `minLength`, `pattern`) 和复杂类型（`object`, `array`），或将其封装为内部包供多个项目复用。
- 打包与发布： 为 Electron 添加 `electron-builder` 并配置 `build` 脚本以生成可发布安装包。

**参考文件**
- 主进程入口：[main/index.js](main/index.js)
- 预加载脚本：[main/preload.js](main/preload.js)
- IPC 处理：[main/ipc/ipcMainHandler.js](main/ipc/ipcMainHandler.js)
- 插件示例目录：[plugins/hypermesh](plugins/hypermesh)
- 渲染端入口：[renderer/src/main.js](renderer/src/main.js)
- 渲染端 JSON Schema 表单：[renderer/src/components/JsonSchemaForm/JsonSchemaForm.vue](renderer/src/components/JsonSchemaForm/JsonSchemaForm.vue)

---

如需，我可以把架构图（ASCII 或 Mermaid）加入文档，或把 `JsonSchemaForm` 扩展为支持复杂 schema 并编写单元测试。