# 昼雨暗夜 · Worldbuilding Archive

一个以设定为主体的原创世界档案站点。首页先介绍设定，再放小说《旅途》，然后是毛五照片与其它分区。

## 域名

- 正式域名：<https://huimo-wuling.space>
- 根目录 `CNAME` 指向该域名；`www` 通过 DNS CNAME 指向 `huimo-wuling.github.io`，并由 GitHub Pages 301 到裸域名。
- 全站 canonical、`sitemap.xml`、`robots.txt` 都使用正式域名。
- 旧 `huimo-wuling.github.io` 页面保留 canonical 指向新域名，旧链接不会立刻失效。

## 社交

- QQ：3592378399
- 微信：zjq18763527961
- Bilibili：<https://space.bilibili.com/39091683162>
- 抖音：97015833820

链接同时出现在「关于 → 联系」和全站页脚；微信号卡片点击可复制。

## 信息架构

主导航：

| 中文 | English | 说明 |
| --- | --- | --- |
| 设定 | Setting | 站点主体：世界观 / 位面 / 角色 |
| 小说 | Novel | 《旅途》与章节 |
| 毛五 | Maowu | 14 张出毛照片 |
| 稿件及周边 | Commission & Merchandise | 4 件稿件 + 周边陈列 |
| 留言板 | Message Board | GitHub Discussions + giscus |
| 友链 | Friends | 预留分区，链接待补 |
| 关于 | About | 项目、作者、授权、FAQ、联系 |

二级导航：

- 设定页：设定 / 世界观 / 角色
- 小说页：小说 / 故事

首页结构：

1. Hero：只保留「昼雨暗夜——灰漠和兀凌的旅程」
2. 探索：8 个板块入口，4 列竖版预览卡——设定 / 角色 / 小说 / 毛五 / 稿件及周边 / 留言板 / 友链 / 关于

首页预览图在 `images/previews/`，统一为 880×1000 竖版。首页不再展开设定或小说的具体内容，只做带预览的入口索引；详细内容放在各自的板块页。

## 文件说明

```
index.html                 首页（设定 / 角色 / 小说 / 毛五 / 稿件及周边 / 更多）
CNAME                      自定义域名 huimo-wuling.space
sitemap.xml                正式域名的页面索引
robots.txt                 搜索引擎规则与 sitemap 地址
novel.html                 小说总览（故事 + 阅读路径）
works.html                 稿件及周边（4 件作品 + 描述 + lightbox + 周边陈列）
about.html                 关于 / 授权 / FAQ / 联系
stories/index.html         章节目录（由 build.js 生成）
stories/chapter-*.html     章节正文（由 build.js 生成）
world/index.html           设定总览（核心设定 / 位面 / 角色）
world/lore.html            世界设定长文 + 侧边目录
characters/index.html      角色索引
characters/huimo.html      灰漠档案
characters/wuling.html     兀凌·韫档案
maowu.html                 毛五照片（14 张 + lightbox）
photography.html           旧「摄影」地址，重定向到 maowu.html
merch.html                 旧「周边」地址，重定向到 works.html
guestbook.html             留言板（GitHub Discussions + giscus）
links.html                 友情链接（留白）
css/style.css              全站样式与设计 token
css/image.css              旧版图片样式（页面已不引用，可保留）
js/rain.js                 背景雨幕 canvas
js/site.js                 移动端导航 / 滚动入场 / 阅读进度 / 照片 lightbox
build.js                   从 小说.txt 生成章节页与章节目录
favicon.svg                站点图标
images/maowu/              毛五照片：全图 WebP + thumbs/ 缩略图
images/works/              稿件作品：4 张优化后的 WebP
images/decor/              两张签名：全站固定装饰（透明 WebP）
images/previews/           首页各板块预览图（880×1000 竖版 WebP）
images/                    其它原图与优化后的 WebP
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

## 毛五照片

`maowu.html` 已放入 14 张出毛照片：

- 全图：`images/maowu/*.webp`（长边 2200）
- 缩略图：`images/maowu/thumbs/*.webp`（长边 900）
- 页面使用 masonry 网格；点击照片打开 `#photo-dialog` lightbox。

新增照片时，生成同规格的全图与缩略图，然后在 `.photo-grid` 里复制一个 `.photo-card` 按钮，更新 `data-full`、`data-caption` 和 `img` 的尺寸即可。

> 照片文件名以 `_` 开头。仓库根目录的 `.nojekyll` 用于让 GitHub Pages 直接提供这些文件；不要删除它，否则照片会 404。

## 如何填充预留分区

- `merch.html`：把 `.placeholder-grid--poster` 里的占位框换成商品卡片。
- `guestbook.html`：已接入 GitHub Discussions 与 giscus，内嵌评论已启用。
- `links.html`：把 `.placeholder-grid` 里的占位框换成友链卡片。
- `photography.html`：旧地址，已重定向到 `maowu.html`。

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
- 主要组件：`.hero`、`.page-hero`、`.subnav`、`.station`、`.preview-grid`、`.preview-card`、`.works-grid`、`.work-card`、`.entry-card`、`.archive-card`、`.profile-card`、`.chapter-card`、`.novel-strip`、`.photo-grid`、`.photo-dialog`、`.prose`。
- 设定页共用「设定 / 世界观 / 角色」二级导航；小说页共用「小说 / 故事」二级导航。章节页与目录页由 `build.js` 生成同一套导航、页脚和「小说 / 故事」面包屑。
- 两张签名图（`images/decor/`）由 `js/site.js` 注入 `.site-decor`，作为全站固定背景装饰；稿件页不再列出它们。
- 断点：1024 / 980（导航折叠）/ 620。
- 所有动效尊重 `prefers-reduced-motion`。
- 雨幕由 `js/rain.js` 注入固定 canvas；内容层级为 1，雨幕为 0。
- 图片已转为 WebP；毛五照片全图长边 2200、缩略图长边 900，原图保留在 E 盘源目录，不进入仓库。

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
