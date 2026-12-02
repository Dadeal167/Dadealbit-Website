# 自动发布 Dadealbit

编辑器仓库的「编辑器检查与发布」在提交和 PR 上运行核心检查。推送 `vX.Y.Z` 标签时，标签必须与编辑器的 `package.json` 版本一致。检查通过后，工作流发布单文件 HTML 和带便携 Node 的 Windows 知乎助手 ZIP。正式发布使用默认构建，不启用 Spine 运行库。

## 启用官网自动更新

1. 在官网仓库的 **Settings → Secrets and variables → Actions → Variables** 中设置 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_PUBLISHABLE_KEY`。这两项会进入浏览器构建，使用项目 URL 和公开的 `sb_publishable_` 密钥。
2. 官网工作流每小时检查编辑器的最新正式版，有新版本才构建。需要正式版发布后立刻触发时，可在编辑器仓库的 **Settings → Secrets and variables → Actions → Secrets** 中设置可选的 `WEBSITE_DISPATCH_TOKEN`。令牌只需访问 `Dadealbit-Website`，权限为 **Actions: Read and write**。
3. 官网的 Pages 发布来源使用 `main` 分支的根目录。自动发布会上传编辑器新产物并通过 Pages API 请求构建，使用官网仓库自己的 GitHub Actions 令牌。工作流随后检查官网实际返回的编辑器版本。

官网工作流根据编辑器仓库的最新正式 Release 构建。第一次运行需要一个已包含 `build:online` 的正式标签。在 Actions 中手动运行「更新官网在线编辑器」时，默认只构建和检查。确认构建成功后可取消勾选「只构建和检查」重跑。

编辑器 Release 已存在，且附件齐全时，重跑会继续通知官网。官网构建因配置或分支更新失败时，可以在官网仓库重新运行工作流。官网保留当前版本和上一次部署的版本，已经打开上一版的页面仍能读取对应资源。
