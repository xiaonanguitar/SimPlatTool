# 运行说明 (RUNNING.md)

**先决条件**
- 安装 Node.js（推荐 v18+ 或与项目兼容的版本）。
- 已安装 npm（随 Node 一起）。
- 在 Windows 环境上，确保有网络访问 npm registry 与 GitHub（或设置代理）。

**环境变量**
- `ELECTRON_MIRROR`：当下载 Electron 二进制受限时，可设置为镜像，例如 `https://npmmirror.com/mirrors/electron/`。
- `SKIP_ELECTRON_DOWNLOAD`：设置为 `true` 可跳过 Electron 二进制下载（仅当你手动提供二进制时使用）。

**安装依赖**
1. 在项目根目录运行（会同时安装 renderer 依赖）：

```powershell
npm install
```

2. （可选）如果只需安装渲染端依赖：

```powershell
cd renderer
npm install
```

> 注意：首次 `npm install` 可能会下载 Electron，大型文件在公司网络或被防火墙拦截时会失败。可用 `ELECTRON_MIRROR` 指向国内镜像再试。

**运行开发环境**
- 启动 renderer（Vite）开发服务器：

```powershell
npm run dev --prefix renderer
# 或项目根
npm run dev:renderer
```

- 启动 Electron + renderer（并行）：

```powershell
npm start
```

> `npm start` 使用 `concurrently` 先运行 renderer dev，再启动 Electron 主进程。

**常见问题与解决**
- 报错 `install.js getaddrinfo ENOTFOUND github.com` / `read ECONNRESET`：
  - 检查 DNS 或代理配置，或设置 `ELECTRON_MIRROR` 指向镜像后重试：
    ```powershell
    $env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
    npm install
    ```
- 报错 `Install @vitejs/plugin-vue to handle .vue files`：
  - 确认 `renderer/vite.config.js` 中已启用 `@vitejs/plugin-vue`，并在 `renderer/package.json` 中安装了 `vite` 和 `@vitejs/plugin-vue`。
- 报错 `uuid` 未解析：
  - 在 `renderer` 目录安装 `uuid`：
    ```powershell
    cd renderer
    npm install uuid
    ```

**构建生产包**
- 构建 renderer：

```powershell
cd renderer
npm run build
```

- 打包 Electron（示例，项目未包含打包脚本）：
  - 你可以添加 `electron-builder` 或 `electron-forge` 等工具并配置 `package.json` build 脚本。

**调试建议**
- 若发生模块未解析或语法错误：打开 Vite 控制台查看具体文件和行号，通常是缺少插件或依赖未安装。
- 若 Electron 二进制下载失败，先设置镜像并重装，或在离线环境手动放置二进制到缓存目录。

**文件参考**
- 主脚本：[package.json](package.json)
- 渲染端 package：[renderer/package.json](renderer/package.json)
- vite 配置：[renderer/vite.config.js](renderer/vite.config.js)

---

如果你需要，我可以把常见问题部分扩展为故障排查清单或添加安装脚本来自动设置镜像。