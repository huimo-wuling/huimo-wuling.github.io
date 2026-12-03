# 昼雨暗夜 · Worldbuilding Archive

一个原创世界观与长篇故事的静态站点。结构参考了「作品档案 / 分区导航 / 站台式标题 / 卡片索引」的个人作品站做法，但保留了原来的雨夜、深蓝与长文阅读气质。

## 信息架构

主导航：

| 中文 | English | 说明 |
| --- | --- | --- |
| 小说 | Novel | 总览页；故事 / 世界观 / 角色都收在下面 |
| 摄影 | Photography | 预留分区，内容待补 |
| 周边 | Merchandise | 预留分区，内容待补 |
| 留言板 | Message Board | GitHub Discussions + giscus |
| 友链 | Friends | 预留分区，链接待补 |
| 关于 | About | 项目、作者、授权、FAQ、联系 |

小说页内二级导航：小说 / 故事 / 世界观 / 角色。故事、世界观、角色页都带这条子导航与「小说」面包屑。

首页结构：

1. Hero：作品名、英文副标、简介、开始阅读 / 进入小说、三项统计
2. 01 小说：小说总览 + 故事 / 世界观 / 角色 三个入口
3. 02 更多分区：摄影 / 周边 / 留言板 / 友链，其中留言板已开放
4. 引言带 + 五列页脚

## 文件说明

```
novel.html                 小说总览（故事 / 世界观 / 角色入口）
index.html                 首页
about.html                 关于 / 授权 / FAQ / 联系
stories/index.html         章节目录（由 build.js 生成）
stories/chapter-*.html     章节正文（由 build.js 生成）
world/index.html           世界观索引
world/lore.html            世界设定长文 + 侧边目录
characters/index.html      角色索引
characters/huimo.html      灰漠档案
characters/wuling.html     兀凌·韫档案
photography.html           摄影（留白）
merch.html                 周边（留白）
guestbook.html             留言板（GitHub Discussions + giscus）
links.html                 友情链接（留白）
css/style.css              全站样式与设计 token
css/image.css              旧版图片样式（页面已不引用，可保留）
js/rain.js                 背景雨幕 canvas
js/site.js                 移动端导航 / 滚动入场 / 阅读进度 / 目录高亮
build.js                   从 小说.txt 生成章节页与章节目录
favicon.svg                站点图标
images/                    原图与优化后的 WebP
```

## 如何更新正文

编辑根目录的 `小说.txt`，按原来的格式写：

```
旅途 序章:回忆（1）
正文……

旅途 第一章:离离
正文……

旅途 第二十九章:璀璨的来信
正文……
```

然后在项目根目录运行：

```bash
node build.js
```

会重新生成 `stories/chapter-*.html` 和 `stories/index.html`。章节页的上一章 / 下一章、字数、阅读时间、目录分组都会自动更新。

> 注意：`build.js` 会覆盖 `stories/` 下的章节页与目录页。若要手改章节模板，请改 `build.js` 里的模板，不要直接改生成后的 HTML。

## 如何填充预留分区

- `photography.html`：把 `.placeholder-grid` 里的占位框换成图片卡片。
- `merch.html`：把 `.placeholder-grid--poster` 里的占位框换成商品卡片。
- `guestbook.html`：已接入 GitHub Discussions 与 giscus，不需要再替换；安装 giscus App 后内嵌评论即可使用。
- `links.html`：把 `.placeholder-grid` 里的占位框换成友链卡片。

这些页面已经接好统一导航、页脚、页头与响应式布局，只需要替换内容区。

## 留言板

留言板由 GitHub Discussions 承载，讨论区地址：

<https://github.com/huimo-wuling/huimo-wuling.github.io/discussions/1>

页面内嵌 giscus，配置写在 `guestbook.html`：

- `data-repo`：`huimo-wuling/huimo-wuling.github.io`
- `data-repo-id`：`R_kgDOSs-a2w`
- `data-category`：`General`
- `data-category-id`：`DIC_kwDOSs-a284DMlQR`
- `data-mapping="specific"`，`data-term="留言板"`

**当前状态**：giscus App 已安装并授权本仓库，内嵌评论已启用。页面会从 `discussion.totalCommentCount` 读取「共 N 条留言」，并在 giscus 加载成功后自动隐藏 fallback。

如果以后更换仓库或重新部署，需要重新安装并授权：

<https://github.com/apps/giscus/installations/new>

没有 GitHub 账号的读者仍然可以直接阅读讨论区；发表评论需要 GitHub 登录。

## 设计约定

- 颜色、字体、间距集中在 `css/style.css` 顶部的 `:root`。
- 主要组件：`.hero`、`.page-hero`、`.subnav`、`.station`、`.entry-card`、`.archive-card`、`.profile-card`、`.chapter-card`、`.prose`。
- 小说相关页面共用 `.subnav` 二级导航；章节页与目录页由 `build.js` 生成同一套导航、页脚和「小说 / 故事」面包屑。
- 断点：1024 / 980（导航折叠）/ 620。
- 所有动效尊重 `prefers-reduced-motion`。
- 雨幕由 `js/rain.js` 注入固定 canvas；内容层级为 1，雨幕为 0。
- 图片已转为 WebP（约 80–190 KB/张）；原图保留在 `images/` 方便再导出。

## 本地预览

```bash
# 任选其一
python -m http.server 8099
npx serve .
```

然后打开 `http://127.0.0.1:8099/`。不要直接双击 `index.html`，`file://` 下部分相对路径与脚本行为会不一致。

## 同步到 Git

这个目录现在是一个 git 仓库，remote 指向 `huimo-wuling/huimo-wuling.github.io`，默认分支 `main`。每次改完可以：

```bash
git add -A
git commit -m "描述这次改动"
git push
```

或者直接用仓库里的脚本：

```powershell
.\sync.ps1 -Message "描述这次改动"
```

脚本会自动 `git add -A`、提交并推送；没有改动时会直接退出。凭据由 Windows 凭据管理器保存，通常不需要重复登录。

> 如果改了 `小说.txt`，先运行 `node build.js`，再同步。

## 部署

这是纯静态站点，直接把本目录内容推到 `huimo-wuling/huimo-wuling.github.io` 的默认分支即可，GitHub Pages 会自动发布。
