# 开发与运行

推荐 Node.js 24，最低 22.13。仓库包含 npm 锁文件。在项目根目录执行 `npm ci`，首次安装需要联网。运行核心功能不需要环境变量。

| 命令 | 用途 |
| --- | --- |
| npm run dev | 启动 Vite 热更新。开发模式不安装生产离线缓存 |
| npm run build | TypeScript 严格检查、构建 dist、生成服务工作线程 |
| npm start | 在 127.0.0.1 的 48157 端口预览本机生产包，端口被占用时退出 |
| npm run check / npm run format | 检查或统一源码格式 |
| npm test | Vitest 运行规则、数据库迁移及备份测试 |
| npx playwright install chromium webkit | 首次运行浏览器测试或更新 Playwright 后安装浏览器 |
| npm run e2e | 用现有 dist 在 4173 端口跑桌面和移动端浏览器测试 |
| npm run test:pages | 在临时目录单独构建 /STARDEU/ 子路径，检查离线读取，端口 48218 |
| npm run screenshots | 独立构建开源版，从空浏览器生成 21 张入口及示例截图，不覆盖本机 dist，端口 48216 |
| npm run screenshots:local | 构建本机版，在 release/screenshots 生成对应截图，完整本机包另含三张物品图标图集截图 |
| npm run notices | 从已安装的依赖刷新许可证文本，依赖更换时也应复查字体声明 |

日常使用先执行 `npm run build`，再 `npm start`，打开 [本机应用](http://127.0.0.1:48157/)。关闭服务后可再用 `npm start` 启动。更新项目后请重新构建，并关闭该源的旧标签页再打开，以便新服务工作线程接管。不要从文件管理器直接打开 dist/index.html。

## 可选素材

本机使用时，将完整的 StardeU-Art 目录置于 references.local 下，保留目录内的 catalog.json 与各组 views。重新构建即可生效。构建插件通过 pngjs 合并本机精灵，未找到目录时仍可正常启动。用 STARDEU_PORTABLE=1 npm run build 构建不含本机素材的版本。分发前核对 [美术说明](ASSETS.md)。

## 离线与迁移

1. 首次通过 localhost、回环地址或可信 HTTPS 来源打开生产包，在「设置 → 存储与备份」确认「已可离线使用」。
2. 在形象入口点「体验示例」，试用断网刷新。确认正常后，在个人档创建自己的资料。
3. 换设备、换浏览器、清理存储或变更访问地址前，分别导出需要保留的档案。个人档的文件只能恢复到个人档。
4. 在新浏览器先选择对应档案，再从「设置 → 存储与备份」选择文件。个人档也可在入口选择「恢复存档」。核对版本数及图片数，确认覆盖。在新环境检查一条旧记录及其照片，再决定是否清理旧环境。

## GitHub 工作流

测试工作流随 push 和 pull request 执行。Pages 工作流仅接受手动触发，仓库中的静态构建不会自动发布。准备对外发布时，按 [GitHub Pages 自定义工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 设置来源，检查域名与隐私边界，再由维护者手动执行 Publish to GitHub Pages。构建读取 BASE_PATH，例如 /STARDEU/。只上传 dist。

## 模块边界

扩展物品字段时先改 src/domain/model.ts 与事件迁移，再改规则、表单、详情和测试。新 UI 文案应向 src/ui/locale.ts 归拢。首版只提供简体中文，现有部位和状态标识也使用中文。国际化时需映射显示文案并保留历史数据键。辅助识别接口 ItemAssistant 仅有类型定义，不会调用外部服务。

构建工具通过 npm overrides 指定 Workbox 使用的 glob 版本。更新 PWA 依赖时应执行完整构建、离线测试与子路径测试，再评估是否移除该设置。
