# 谭鹏作品集 V4

在 Dot 中打开此仓库的 `codex/v4-source` 分支，项目位于分支根目录。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## 修改内容

- `src/Home.tsx` 是首页和首屏作品切换。
- `src/data.ts` 管理项目顺序、封面和展示方式。
- `src/content.json`、`src/ningcaichen.json` 和 `src/wanmotang.json` 保存案例内容。
- `src/styles.css` 是页面样式。作品图片在 `public/media/`，尺寸记录在 `src/media.json`。

## 发布到 GitHub Pages

```sh
pnpm build --base=/tanpeng-portfolio-share/v4/
```

构建结果在 `dist/`。公开版由 `gh-pages` 分支的 `v4/` 提供，发布时用构建结果更新该目录。

[打开 V4 公开版](https://647603050-zhurou.github.io/tanpeng-portfolio-share/v4/)
