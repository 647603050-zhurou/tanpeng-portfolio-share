# 谭鹏作品集 V3

在 Dot 中打开仓库的 `codex/v3-source` 分支。根目录是最新 V3 预览版的源码，`dist/media/` 存放构建使用的作品图片。

## 本地预览

```sh
node build.mjs
node preview.mjs
```

访问 `http://127.0.0.1:4177/`。主页和五个案例由 `build.mjs` 和 `content.json` 生成，样式和交互在根目录的 CSS 和 JS 文件中。

替换媒体时，可用 Pillow 和 V2 图片目录重新生成不同尺寸的图片，再执行 `node build.mjs`。

```sh
python make-media.py /path/to/v2-source
```
