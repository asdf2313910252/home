# 快速参考

## 项目命令

```bash
pnpm install     # 安装依赖
pnpm run dev     # 开发服务器 (localhost:3000)
pnpm run build   # 生产构建（推送前必须跑）
pnpm run lint    # ESLint 检查
pnpm run start   # 生产模式启动
```

## 项目结构

```
app/
  page.tsx              # 主页
  layout.tsx            # 根布局
  sitemap.ts            # SEO sitemap 自动生成
  header.tsx            # 导航栏（/blog 路径自动隐藏）
  footer.tsx            # 页脚
  api/music/route.ts    # 音乐文件 API
  api/posts/route.ts    # 博客文章 API
  blog/
    page.tsx            # 博客独立列表页
    [slug]/page.tsx     # 文章详情页
    layout.tsx          # 博客布局
  2fa/page.tsx          # 2FA 验证页面
  toggle/
    page.tsx            # 功能开关页面
    config.ts           # 集中式功能开关配置
components/
  MusicPlayer/
    index.tsx           # 播放器主入口
    ControlBar.tsx      # 播放控制按钮
    ProgressBar.tsx     # 进度条 + 时间
    PlaylistPanel.tsx   # 歌曲列表面板
    LyricsDisplay.tsx   # 歌词显示
  ErrorBoundary.tsx     # React 错误边界
  ImageViewer.tsx       # 图片放大查看器
  MarkdownContent.tsx   # Markdown 渲染
  BlogModalContentClient.tsx  # 博客弹窗内容
hooks/
  useAudioPlayback.ts   # 音频控制 + 状态管理 + 持久化
  useMediaSession.ts    # 通知栏/锁屏 Media Session
lib/
  types.ts              # 共享类型（Track, Post）
  constants.ts          # 常量（LAZYMOON_API 等）
  storage.ts            # localStorage 工具函数
  cover.ts              # 封面路径归一化
  posts.ts              # 博客文章读取
  loaders/
    index.ts            # 统一 loadPlaylist 入口
    local.ts            # 本地音乐加载
    netease.ts          # 网易云歌单加载
    types.ts            # 加载器类型定义
scripts/
  generate-music-manifest.mjs  # 构建时生成 tracks.json + 封面提取
```

## 功能开关

编辑 `app/toggle/config.ts`，保存后刷新页面即可：

```typescript
export const CONFIG = {
  showLoadingAnimation: false,  // 首页加载动画
  show2FAPage: false,           // 2FA 验证页面
  showMusicPlayer: true,        // 音乐播放器
  showBlogSection: true,        // 主页博客入口
  blogDisplayMode: 'page',      // 'page' | 'floating'
}
```

## 音乐播放器架构

```
lib/loaders/           # 数据加载层
  local.ts             # 扫描 public/music/ + tracks.json
  netease.ts           # 网易云 API 歌单

hooks/useAudioPlayback.ts  # 状态管理层
  - 播放控制（play/pause/next/prev）
  - 播放模式（顺序/随机/循环/单曲）
  - localStorage 持久化
  - Media Session API

components/MusicPlayer/    # UI 展示层
  index.tsx           → 主入口（模态框 + 布局）
  ControlBar.tsx      → 播放/暂停/上下首/模式切换
  ProgressBar.tsx     → 进度条 + 时间显示
  PlaylistPanel.tsx   → 歌曲列表 + Tab 切换
  LyricsDisplay.tsx   → LRC 歌词同步显示
```

## 关键 CSS 模式

```css
/* 响应式间距 */
space-y-16 md:space-y-24

/* 方向切换：手机竖排 → 桌面横排 */
flex-col md:flex-row

/* 图片自适应 */
w-24 h-24 md:w-32 md:h-32

/* 文字大小 */
text-sm md:text-base

/* 文字溢出 */
truncate
line-clamp-2
break-all
```

## 屏幕尺寸断点

| 设备 | 宽度 | Tailwind |
|------|------|----------|
| 手机 | ~375px | 默认 |
| 手机横屏 | 640px | `sm:` |
| 平板 | 768px | `md:` |
| 桌面 | 1024px | `lg:` |

## 本地测试

1. `pnpm run dev`
2. Chrome DevTools → 设备切换图标 → 选择设备尺寸
3. 推荐测试：iPhone SE (375×667)、iPad (768×1024)、Desktop (1920×1080)
