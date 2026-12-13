# 谭鹏作品集 V5

[在线浏览 V5](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v5/) · [V4 存档](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v4/)

V5 的源码位于 `codex/v5-source`。首页有大图和列表两种浏览方式。案例地址沿用 `?project=baobao` 等参数，可以直接分享。

## 本地预览

使用 Node.js 22.12 或更新版本和 pnpm 11.25.0，在分支根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## 编辑

- 在 `src/data.ts` 调整顺序、引言与项目属性，在 `src/entry-media.ts` 更换首页与详情封面。
- 案例内容保存在 `src/content.json`、`src/ningcaichen.json`、`src/wanmotang.json`。图片和尺寸分别位于 `public/media/`、`src/media.json`。新增详情图时需提供 840 像素预览和 large 目录下的原图。
- `src/Masthead.tsx` 绘制首页字标与蓝色圆环。`src/Home.tsx`、`src/CaseStudy.tsx` 和 `src/Viewer.tsx` 分别控制首页、详情和大图浏览。
- 点击或轻触大图可缩放，放大后拖动平移。左右方向键或滑动可翻图，Esc 关闭。

## 构建和发布

```sh
pnpm build
pnpm preview
```

构建使用相对资源路径。发布时将 `dist/` 的内容放进 `gh-pages` 分支的 `v5/`。V5 单独提供全部图片，无需从 V4 加载资源。
