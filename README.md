# 圣诞应许之约

一个可部署到 Netlify 与 GitHub Pages 的静态网页。页面主体与圣经数据在构建阶段一起打包发布，运行时不再从 jsDelivr / raw.githubusercontent.com 拉取经文。

## 数据来源与许可

圣经数据来自 [Ezra-Zhao/bible-cuv-dataset](https://github.com/Ezra-Zhao/bible-cuv-dataset)：1919 年和合本译文、圣经公会电子本规范化字形，66 卷、31,103 节。数据集许可为 CC BY 4.0。署名：

> 数据来源：bible-cuv-dataset（1919 年和合本译文·圣经公会电子本字形），CC BY 4.0。

本数据不是 1988 年《新标点和合本》。请同时阅读上游仓库的 `DEVIATIONS.md` 与数据许可说明。项目中的网页和构建代码暂未另行授予开源许可证；公开仓库不等于自动授予代码再利用许可。

## 本地构建

需要 Node.js、curl、unzip。

```bash
bash scripts/build.sh
```

构建会下载上游公开数据仓库，验证 66 卷及 31,103 节、逐卷文件与逐节 JSON 格式，再生成 `public/`。若下载或校验失败，构建会中止，不会发布缺卷的站点。

## Netlify 部署

1. 将本项目推送到自己的 GitHub **公开仓库**。
2. 在 Netlify 选择 Add new site → Import an existing project，连接该仓库。
3. Build command：`bash scripts/build.sh`；Publish directory：`public`。仓库根目录已有 `netlify.toml`，通常会自动识别。
4. 部署完成后先检查 `/books.json` 与 `/data/books/GEN.jsonl` 是否能访问，再打开首页准备整本圣经。

## GitHub Pages 备用站

仓库内的 `.github/workflows/pages.yml` 会在推送 `main` 分支后自动构建并发布。首次需要在 GitHub 仓库 Settings → Pages → Build and deployment 中选择 **GitHub Actions**。

## 注意

- 全球 CDN 不保证中国大陆每个运营商、每个地区都稳定；必须实测。
- 首次打开网页只显示页面，不会阻塞在完整经文下载上；点击抽取或“提前准备”时读取同源数据文件。
- 完整数据文件约 21 MB 未压缩。构建平台发布的是静态资源，浏览器会按需读取各卷。
- `save` 用于下载 PNG；`share` 优先调用系统分享文件接口，不支持时回退为分享文字与链接。
