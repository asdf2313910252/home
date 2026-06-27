# 安装和使用指南

## 系统要求

- Node.js 18+

## 安装步骤

```bash
git clone https://github.com/AGAGAG666/AG_home.git
cd AG_home
pnpm install
pnpm run dev     # http://localhost:3000
pnpm run build   # 构建
```

## 功能开关

编辑 `app/toggle/config.ts`：

```ts
export const CONFIG = {
  showLoadingAnimation: false,  // 首页加载动画
  show2FAPage: false,           // 2FA 页面
  showMusicPlayer: true,        // 音乐播放器
  showBlogSection: true,        // 博客区域
  blogDisplayMode: 'page',      // 'page'独立页 / 'floating'弹窗
}
```

修改后刷新页面即可生效。

## 自定义

### 个人信息

编辑 `app/data.ts` 修改社交链接和项目列表，`app/page.tsx` 修改自我介绍。

### 头像

替换 `public/avatar.jpg`（建议 400×400px 以上）。

### 网页标题/描述

编辑 `app/layout.tsx` 中的 `metadata`。

### 添加博客文章

在 `app/blog/` 下创建 `.md` 文件：

---
```
title: 文章标题
description: 简短描述
date: 2026-04-16
cover: /blog/image.jpg
tags: ["标签1", "标签2"]
pinned: true   # 可选，置顶
```
---

正文 Markdown 内容

图片放在 `public/blog/`，引用路径为 `./blog/图片文件名`。

### 添加音乐

音频文件放入 `public/music/`（支持 .mp3/.wav/.ogg/.flac/.m4a/.aac）。

构建时自动提取元数据（标题、艺术家、时长、内嵌封面）：
- 本地音乐通过 `scripts/generate-music-manifest.mjs` 生成 `public/music/tracks.json`
- 自动提取作者：文件名中的 `__` 后为作者名，例如 `歌曲-A__Bm.mp3` → 作者 Bm
- 封面图提取到 `public/music/covers/`
- 运行 `pnpm run prebuild` 或 `pnpm run build` 时自动执行

网易云歌单通过 `music.171320.xyz` API 拉取，在 `app/toggle/config.ts` 中配置 `playlistId`。

### 上线时间

编辑 `app/footer.tsx` 中的 `launchDate`。

## 部署到Vercel

1. 推送代码到 GitHub
2. 在 [Vercel](https://vercel.com) 导入仓库
3. 自动部署，无需额外配置

## 常见问题

- 构建失败：先跑 `pnpm run lint` 定位 ESLint 错误
- 音乐不显示：确认文件在 `public/music/` 下，格式正确
- 2FA 密钥仅存在本地 localStorage，不会上传服务器
