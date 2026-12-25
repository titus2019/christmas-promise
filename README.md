# 圣诞应许之约

**线上网站：** https://titus2019.github.io/christmas-promise/

一个静态圣经经文祝福抽签网页，使用 GitHub Pages 自动构建和发布。圣经数据与网页资源均保存在本仓库，运行时只从本站同源读取，不依赖第三方 CDN 才能显示核心内容。

## 网站更新与部署（维护者操作）

网站源码在 GitHub 仓库： https://github.com/titus2019/christmas-promise

1. 打开仓库，进入需要修改的文件（例如 `index.html`、`assets/` 或 `data/books/`）。
2. 修改后提交到 `main` 分支（Commit changes）。
3. GitHub 会自动启动 **Actions → Deploy to GitHub Pages** 工作流。
4. 等待 `build` 和 `deploy` 两个任务均显示绿色成功。
5. 打开线上网站，使用浏览器强制刷新：Mac 按 `Command + Shift + R`，Windows 按 `Ctrl + F5`。

**Pages 地址：** https://titus2019.github.io/christmas-promise/

首次配置 Pages 时，在仓库 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。之后每次向 `main` 提交代码都会自动部署；也可以在 **Actions** 页面手动运行工作流。

## 仓库结构

- `index.html`：网页主体、交互和经文加载逻辑。
- `assets/logo.svg`：网站 Logo。
- `assets/christmas-hero.svg`：本地圣诞首页背景图。
- `favicon.svg`：浏览器标签页图标。
- `books.json`：66 卷书卷索引。
- `data/books/*.jsonl`：66 卷逐节经文数据。
- `scripts/build.sh`：将网页、经文和图片复制到 `public/` 并执行数据校验。
- `scripts/validate-data.mjs`：构建时检查66卷及31,103节数据完整性。
- `scripts/generate-qr.mjs`：构建时生成同源分享二维码，避免第三方图片跨域或加载失败。
- `.github/workflows/pages.yml`：GitHub Pages 自动部署流程。

## 本地构建与检查

需要 Node.js 20 或更新版本：

```bash
bash scripts/build.sh
```

构建只使用仓库内文件，不再下载上游数据，也不需要 curl 或 unzip。成功后生成 `public/`；如缺少书卷或经文数量校验不通过，构建会中止。

## 经文加载与故障保护

- 网页打开后自动准备整本圣经；经文文件从本站 `books.json` 和 `data/books/` 加载。
- 浏览器支持时会将逐卷数据保存到 IndexedDB，后续访问优先使用本机缓存。
- 单个资源请求最多尝试 **20 次**；请求超时为7秒，失败后逐步等待再重试。
- 最多并行读取 **6 卷**，避免大量并发请求拖慢设备。
- HTTP 400、403、404 等明确的资源错误不做无意义重试；其他网络错误及可重试状态会自动重试。
- 达到重试上限后，页面会显示失败的具体资源和原因，不会无限 loading；网站始终只从完整和合本经文库抽取。
- 首页背景图与 Logo 均为仓库内的本地 SVG，不依赖外部图片站点；背景图另有内置备用图。

## 数据来源与许可

圣经数据来自 [Ezra-Zhao/bible-cuv-dataset](https://github.com/Ezra-Zhao/bible-cuv-dataset)：1919 年和合本译文、圣经公会电子本规范化字形，66 卷、31,103 节。数据集许可为 CC BY 4.0。署名：

> 数据来源：bible-cuv-dataset（1919 年和合本译文·圣经公会电子本字形），CC BY 4.0。

本数据不是 1988 年《新标点和合本》。请同时阅读仓库中的 `DATASET-LICENSE.md` 与 `DEVIATIONS.md`。网页和构建代码的许可情况以仓库中的 `LICENSE` 为准。

## 注意

- GitHub Pages 是静态托管服务，部署完成后可能需要浏览器强制刷新才能看到最新版本。
- 不同网络环境访问 GitHub Pages 的速度可能不同；核心图片与经文文件已放入本站仓库。
- 保存祝福卡会打开 PNG 预览，可在手机长按图片保存到相册，也可点按下载链接。卡片二维码由仓库脚本生成并同源加载，不依赖二维码图片站。
- 分享祝福优先通过系统分享面板发送网站链接；网站提供通用 Open Graph 分享卡片元信息。微信是否显示链接卡片、卡片缓存与展示样式由微信控制。自定义微信内分享卡片通常还需要公众号 JS-SDK、已配置的安全域名和服务端签名；当前 GitHub Pages 静态站点不具备签名服务，因此只能提供通用网页分享信息，不能保证微信卡片效果。
