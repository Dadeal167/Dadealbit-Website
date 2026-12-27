# Dadealbit Markdown 编辑器官网

首页、在线编辑器、下载入口和草稿迁移说明由 GitHub Pages 托管。现有的 [旧版编辑器](https://dadeal167.github.io/Dadeal.bit-Markdown-Editor/) 可继续打开并导出草稿。

在线编辑器可以从支持网页应用安装的浏览器菜单添加到桌面。首次成功加载并完成缓存后，可以在同一浏览器断网重开。

编辑器发布新版本后可通过 GitHub Actions 自动更新官网。[自动发布配置](.github/RELEASE.md)

要更新在线编辑器，在 [编辑器仓库](https://github.com/Dadeal167/Dadeal.bit-Markdown-Editor) 中运行 `pnpm build:online`，再将完整的 `dist/online` 交给本站打包脚本。

```sh
node scripts/package-editor.mjs "../Dadealbit/dist/online" 1.2.2
```

手动发布时，一并提交新生成的 `editor/index.html`、`editor/sw.js`、`editor/shell-*.html` 和 `editor/releases/` 中的对应版本目录。安装清单和图标也在对应的版本目录中。已加载的可选工具可以复用本地缓存，云端文档和未缓存的工具仍需要网络。

绘图页的源码位于 `plot/`。修改源码后运行 `node scripts/package-plot.mjs`，使用相邻 `Dadealbit` 仓库的 esbuild 和 KaTeX 更新 `plot/plot.bundle.js`。浏览器打开绘图页时可离线排版公式。

记忆大厅合集播放器位于 `dadeal/`，访问 <https://dadealbit.xyz/dadeal/>。它由本地播放器静态导出：
入口按姓名拼音首字母排序，285 组大厅的数据位于 `dadeal/library.json`，纹理为 WebP，骨骼为浏览器端解压的 gzip 文件。

`dadeal/` 同时包含 282 组非未花大厅的官方特效：`official/lobby/` 为官方特效定义，`official/tex/` 为特效贴图，`official/mesh/` 为 3D 特效网格；`official-fx.js` 与 `official-post.js` 实现粒子／网格模拟、HDR 合成与 URP 风格后期。未花两组及 `Airi0_home` 没有官方特效定义，仍按原 Spine 方式播放。
