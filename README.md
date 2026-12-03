# 谭鹏作品集 V2

在 Dot 中打开仓库的 `codex/v2-source` 分支。首页是根目录的 `index.html`，轻量版在 `lite/`。

## 本地预览

在项目根目录启动静态文件服务。

```sh
python -m http.server 4172 --bind 127.0.0.1
```

主页及案例主体在 `index.html`，页面交互由根目录的脚本和样式提供。各项目图片随分支保存。`scripts/build-lite.py` 用于重新生成轻量版。
