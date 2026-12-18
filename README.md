# 谭鹏作品集 V6

[在线浏览 V6](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v6/) · [V5](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v5/) · [V4](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v4/)

V6 的源码位于 `codex/v6-source`。首页有网格和列表两种浏览方式。案例地址沿用 `?project=baobao` 等参数，可以直接分享。右上角的日月按钮可切换主题。浏览器用 `tanpeng-v6-theme` 单独记住 V6 的选择。

## 本地预览

使用 Node.js 22.12 或更新版本和 pnpm 11.25.0，在分支根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## 编辑

- 在 `src/data.ts` 调整顺序、引言与项目属性，在 `src/entry-media.ts` 更换首页与详情封面。
- 给项目的 `pair` 填入两张 16∶9 配图，可在首页网格中展示一大两小的组合。列表只显示主封面。`directions` 决定「关于」里的设计方向与案例链接，工作经历取自 `src/content.json`。
- 案例内容保存在 `src/content.json`、`src/ningcaichen.json`、`src/wanmotang.json`。图片和尺寸分别位于 `public/media/`、`src/media.json`。新增详情图时需提供 840 像素预览和 large 目录下的原图。
- `src/Masthead.tsx` 绘制首页字标与蓝色圆环。`src/Home.tsx`、`src/CaseStudy.tsx` 和 `src/Viewer.tsx` 分别控制首页、详情和大图浏览。
- 点击或轻触大图可缩放，放大后拖动平移。左右方向键或滑动可翻图，Esc 关闭。
- 生产构建会从现有的 480 像素 WebP 图片生成首页内嵌预览，并预先渲染网格。修改封面后重新构建即可。图片地址直接写入页面，手机预览最大宽度为 840 像素，点开大图才加载高清原图。
- 手机预览请求失败时，线上 V6 会尝试读取同站 V5 的 480 像素副本。图片靠近屏幕 4 秒后若仍未显示，则保留原请求，同时尝试该副本。两版的素材目前完全一致。今后更新单独版本的素材时，记得核对 `src/use-mobile-preview.ts` 中的备用路径。

## 构建和发布

```sh
pnpm build
pnpm preview
```

构建使用相对资源路径。发布时将 `dist/` 的内容放进 `gh-pages` 分支的 `v6/`。该目录自带图片和站点资源，V4 和 V5 的目录保持独立。
