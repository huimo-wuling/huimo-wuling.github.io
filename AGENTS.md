# Repository workflow

- 这是一个静态站点仓库。任何改动完成后，都必须提交并推送到 `origin/main`。
- 如果改了 `小说.txt`，先运行 `node build.js`，再提交生成后的 `stories/` 页面。
- 提交前用 `git status` 检查改动；提交信息用中文简述这次改了什么。
- 可以运行 `.\sync.ps1 -Message "描述"` 一键暂存、提交并推送。
- 推送到 `main` 后，GitHub Pages 会自动构建并发布到 <https://huimo-wuling.github.io/>。
