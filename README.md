# FV 官方网站（GitHub Pages + Releases 分发仓库）

本仓库为 **FV Android 影音客户端**的独立公开官网与 APK 分发仓库，与闭源的 Android 源码仓库完全隔离。

## 目录结构

```text
fv-website/
├── index.html                        # 旗舰极简风官网首页（纯静态，零构建依赖）
├── styles.css                        # Apple / DJI 风格视觉排版、硬件设备框与响应式样式
├── main.js                           # 滚动渐显、亮暗主题实景切换、全屏灯箱与版本同步
├── version.json                      # 版本元数据（官网与 App 检查更新共用）
└── assets/
    ├── fv-logo.png                   # FV 真实品牌图标
    ├── screen-tablet-home-light.jpg  # 平板端首页（浅色）
    ├── screen-tablet-home-dark.jpg   # 平板端首页（深色）
    ├── screen-phone-home.jpg         # 手机端首页
    ├── screen-tablet-player.jpg      # 平板端视频播放页（已脱敏为 资源 1~5）
    ├── screen-phone-player.jpg       # 手机端视频播放页（已脱敏为 资源 1~4）
    ├── screen-tablet-live.jpg        # 平板端电视直播页
    ├── screen-phone-live.jpg         # 手机端电视直播页
    ├── screen-tablet-search.jpg      # 平板端聚合搜索结果页（已脱敏为 资源 1）
    └── screen-phone-search.jpg       # 手机端聚合搜索结果页（已脱敏为 资源 1~2）
```

## 发布到 GitHub Pages 步骤

1. 公开仓库地址：`https://github.com/dashu-03/fv`（Pages 访问地址：`https://dashu-03.github.io/fv/`）。
2. 在仓库 `Settings → Pages` 中，将 `Source` 设为 `Deploy from a branch`，分支选择 `main` / `/ (root)`，保存后等待约 1 分钟即可访问。
3. 每次发版时：
   - 在本仓库右侧 `Releases → Create a new release` 上传正式签名后的 `fv-release.apk`；
   - 更新 `version.json` 中的 `version`、`releaseDate`、`changelog` 并提交，官网即自动更新。
