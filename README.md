# AG的个人页

欢迎来到我的的个人页！这里用于分享以及介绍

## 功能

- **博客系统** — Markdown 文章，支持标签/归档/搜索/分页
- **音乐播放器** — 本地音乐 + 网易云歌单，模块化架构
- **2FA 验证** — TOTP 双重验证码生成（speakeasy）
- **深色/浅色主题** — 跟随系统或手动切换


## 快速开始

```bash
git clone https://github.com/AGAGAG666/AG_home.git
cd AG_home
```
安装依赖
```
pnpm install
```
运行
```
pnpm run dev
```
随后访问 [localhost:3000](http://localhost:3000) 查看效果

## 配置

所有功能开关集中在 `app/toggle/config.ts`：

## 安装和使用指南

详见 [INSTALLATION.md](./INSTALLATION.md/)

## 修复与更新
详见 [fix.md](./fix.md/) 与 [update.md](./Update.md/)

## 部署到Vercel

1. 推送代码到 GitHub
2. 在 [Vercel](https://vercel.com) 导入仓库
3. 自动部署，无需额外配置

## 技术栈

- **框架**: Next.js 15
- **UI 库**: React 19
- **样式**: Tailwind CSS v3 + @tailwindcss/typography
- **动画**: motion (framer-motion)
- **图标**: Lucide React
- **主题**: next-themes
- **Markdown解析**: gray-matter + react-markdown + remark-gfm
- **音乐元数据**: music-metadata（构建时提取）
- **音乐API**: music.171320.xyz

## 其他

本项目基于 [nprofile](https://github.com/xiaomuahua666/nprofile) 二次开发