## 2026-06-06: 音乐播放器子组件拆分 + 代码质量优化

### 1. `MusicPlayer.tsx` 拆分为 5 个子组件
- **文件**: `components/MusicPlayer.tsx` (删除) → `components/MusicPlayer/` (新增 5 个文件)
- **问题**: 单文件 286 行，职责混杂，难以维护
- **修复**: 拆分为：
  - `index.tsx` — 主入口（模态框 + 布局）
  - `ControlBar.tsx` — 播放/暂停/上下首/模式切换
  - `ProgressBar.tsx` — 进度条 + 时间显示
  - `PlaylistPanel.tsx` — 歌曲列表 + Tab 切换
  - `LyricsDisplay.tsx` — LRC 歌词同步显示

### 2. 新增 ErrorBoundary 组件
- **文件**: `components/ErrorBoundary.tsx` (新增)
- **问题**: 播放器运行时异常无兜底处理
- **修复**: 添加 React 错误边界，捕获子组件渲染异常并显示友好提示

### 3. 新增 LAZYMOON_API 常量
- **文件**: `lib/constants.ts`
- **问题**: API 地址 `music.171320.xyz` 硬编码在多处
- **修复**: 提取为 `LAZYMOON_API` 常量，统一管理

### 4. `useAudioPlayback` 歌词返回完整对象
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `currentLyric` 返回纯文本 `string`，丢失时间信息
- **修复**: 改为返回完整 `LyricLine` 对象，包含 `{ time, text }`

### 5. 歌词加载竞态处理
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 快速切歌时旧请求可能覆盖新歌词
- **修复**: 添加 AbortController 取消上一次请求

### 6. 歌词显示性能优化
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `currentLyric` 每次状态变化都触发 re-render
- **修复**: 改用 `useMemo` 缓存计算结果

### 10. 翻译歌词 + 罗马音歌词
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 网易云 `/lyric` 接口返回 `tlyric.lyric`（翻译）和 `romalrc.lyric`（罗马音），但 `loadLyrics` 只解析 `lrc.lyric`
- **修复**: 分别解析三个 LRC 文本，用 `Map<number, string>` 按时间戳匹配合并到 `LyricLine.translation` 和 `LyricLine.romaji`
- **UI**: `LyricsDisplay.tsx` 已有翻译/罗马音显示逻辑，无需修改

### 7. 新增 sitemap SEO
- **文件**: `app/sitemap.ts` (新增)
- **问题**: `robots.ts` 声明了 sitemap 但文件不存在
- **修复**: 新增 sitemap 生成，包含首页 + 博客列表页 + 各文章页

### 8. 清理重复配置
- **文件**: `postcss.config.mjs` (删除)
- **问题**: 与 `postcss.config.js` 重复
- **修复**: 删除 `.mjs` 文件

---

## 2026-06-05: 音乐播放器代码质量修复 + sitemap 补全

### 1. `useAudioPlayback.ts` 重复 loader 函数
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: hook 内重新定义了 `loadLocalPlaylist` 和 `loadNeteasePlaylist`，与 `lib/loaders/` 中的正式实现完全重复
- **修复**: 删除 hook 内重复函数，改为 `import { loadPlaylist } from '@/lib/loaders'`，减少约 500 行代码

### 2. shuffle 上下曲逻辑重复
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `nextTrack` 和 `prevTrack` 中的随机索引计算各有一份几乎相同的 15+ 行逻辑
- **修复**: 提取 `getNextIndex()` 和 `getPrevIndex()` 两个纯函数，消除重复

### 3. `useAudioPlayback` 内 3 处 `any` 类型
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `localTracksRaw: any[]`、`trackFromRaw: any`、`loadLocalPlaylist` 参数 `any[]`
- **修复**: 修复前两项随 loader 删除一并消除；`loadLocalPlaylist` 改用 `lib/loaders/local` 的强类型实现

### 4. `useMediaSession.ts` 重复 Track 接口
- **文件**: `hooks/useMediaSession.ts`
- **问题**: 内部定义的 `Track` 接口与 `lib/types.ts` 的共享类型不同步
- **修复**: 删除内部接口，改为 `import type { Track } from '@/lib/types'`

### 5. `lib/loaders/types.ts` 死代码
- **文件**: `lib/loaders/types.ts`
- **问题**: `MusicLoader` 接口未被任何文件引用，`PlaylistItem` 导入也未使用
- **修复**: 删除 `MusicLoader` 接口，移除多余导入，文件从 14 行精简为 7 行

### 6. `robots.ts` 引用不存在的 `/sitemap.xml`
- **文件**: `robots.ts` 声明了 sitemap 但 `app/sitemap.ts` 不存在
- **修复**: 新增 `app/sitemap.ts`，包含首页 + 博客列表页 + 各文章页，满足 `MetadataRoute.Sitemap` 类型

### 7. `.gitignore` 误写条目清理
- **文件**: `.gitignore`
- **问题**: 残留 `.githubCLAUDE.md`（拼写错误，应为 `.claude/`）
- **修复**: 删除该条目

### 8. `postcss.config.mjs` 重复文件
- **文件**: `postcss.config.mjs`
- **问题**: 与 `postcss.config.js` 重复，项目实际使用 `.js` 版本
- **修复**: 删除 `.mjs` 文件

### 9. `.github/workflows/mail.yml` 弃用工作流
- **文件**: `.github/workflows/mail.yml`
- **问题**: 已弃用的邮件通知工作流，不再使用
- **修复**: 删除该工作流文件

---

# 修复日志


# 修复日志

## 2026-05-30: 播放器10项修复 + API切换

### 1. 移除未使用的 `LS_KEYS.TRACKS`
- **文件**: `lib/storage.ts`
- **问题**: `TRACKS` 常量声明但从未使用
- **修复**: 删除该常量

### 2. `reloadMusic` 空 catch 块
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 加载失败时静默吞掉错误，无调试信息
- **修复**: 添加 `console.warn('[MusicPlayer] reload failed:', err)`

### 3. `handleTrackEnd` loopOne 模式状态不一致
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 单曲循环直接 `a.play()` 而未 `.catch()`，play失败时 `isPlaying` 仍为 `true`
- **修复**: 添加 `.catch(() => setIsPlaying(false))`

### 4. `ended` 事件未在 cleanup 中移除
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `audio.addEventListener('ended', onEnd)` 未在 useEffect cleanup 中移除
- **修复**: 添加 `audio.removeEventListener('ended', onEnd)` 和 `audio.removeEventListener('error', onError)`

### 5. `togglePlay` 重复逻辑简化
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `readyState >= 2` 分支和 `canplay` 分支逻辑重复
- **修复**: 统一为单一分支，先检查 `readyState` 再决定是否等待 `canplay`

### 6. `coverRefresh` 3秒超时导致封面闪烁
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 封面刷新3秒后自动重置，网络慢时封面消失
- **修复**: 移除自动超时，改为 img `onLoad` 清除

### 7. MediaSession `setPositionState` 崩溃
- **文件**: `hooks/useMediaSession.ts`
- **问题**: `duration` 为0或 `currentTime > duration` 时抛出异常
- **修复**: 添加 `duration > 0` 检查和 `Math.min(currentTime, duration)` 保护

### 8. 网易云歌单刷新不生效
- **文件**: `app/api/music/route.ts`, `hooks/useAudioPlayback.ts`
- **问题**: `force-static` 导致Vercel构建缓存，刷新按钮无效
- **修复**: 改为 `force-dynamic` + `cache: 'no-store'` + API加时间戳防缓存

### 9. `saveOnUnmount` 保存错误的歌单ID
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: 保存 `activePlaylistId`（浏览Tab）而非 `playingPlaylistId`（播放中）
- **修复**: 改为保存 `playingPlaylistId`

### 10. `extractName` 未使用
- **文件**: `hooks/useAudioPlayback.ts`
- **问题**: `extractName` 函数和 `useCallback` 包裹无引用
- **修复**: 删除函数，`loadLocalPlaylist` 中移除调用（tracks.json已在构建时解析好歌名）

---

## 2026-05-16: 架构回退与修复

### 音乐播放器回退到重构前版本
- **回退**: `MusicPlayer.tsx`、`useAudioPlayback.ts`、`useMediaSession.ts` 回退到 `87588e6`（重构提交前）
- **保留**: 博客系统（`lib/posts.ts`）、图片查看器 Context（`ImageViewerProvider`）等重构改动保持不变
- **修复**: `useAudioPlayback` 中 `ended` 事件在组件卸载时不解绑，确保关闭弹窗后歌播完能触发切歌或状态持久化
- **清理**: 删除 `lib/audio-engine.ts`（引擎模块）

---

## 2026-05-15: 项目架构精简重构

### 封面路径归一化重复（3 处 → 1 处）
- **问题**: `app/api/posts/route.ts`、`app/blog/[slug]/page.tsx`、`components/MarkdownContent.tsx` 各有一套 cover 路径处理逻辑
- **修复**: 提取 `lib/cover.ts` — `normalizeCover()` 函数统一处理

### Post 类型在 API 和客户端之间不一致
- **问题**: `BlogModalContentClient.tsx` 手写 `Post` 接口，API 路由无显式返回类型
- **修复**: 提取 `lib/types.ts` 共享 `Post` 接口，API 路由使用 `satisfies Post[]` 类型检查

### MusicPlayer 抽离 hook 架构
- **问题**: 音频控制、localStorage 持久化、Media Session API 全部内联在 403 行组件中
- **修复**: 拆分为 3 个模块：
  - `hooks/useAudioPlayback.ts` — 音频控制 + 状态管理 + 持久化
  - `hooks/useMediaSession.ts` — 通知栏 API 控制
  - `lib/storage.ts` — localStorage 工具函数
  - `MusicPlayer.tsx` 精简为纯 UI 组件

### 清理
- 删除无引用组件：morphing-dialog、spotlight、text-morph、MagneticWrapper
- 删除 MDX 相关依赖（5 个包）和 `mdx-components.tsx`
- `globals.css` 删除重复 `fadeInUp` 关键帧

---

## 2026-05-14: 音乐播放器与文章页面多项修复

### 播放器关闭重进后显示"未选择歌曲"
- **问题**: 播放音乐后关闭播放器，重新进入显示"未选择歌曲"，但音乐正常播放
- **原因**: `currentTrackIndex` React state 初始化为 -1，组件重新挂载时状态丢失
- **修复**: 
  - `globalState` 改为模块级变量（非 React state），组件卸载后保持不变
  - `currentTrackIndex` 使用惰性初始化（`useState(() => ...)`），首次渲染直接从 localStorage 读取
  - 所有切换歌曲、播放暂停操作都同步更新 `globalState`

### 播放器进度保存卡顿
- **问题**: 关闭窗口重进时进度回退 0.3 秒，且卡 5 秒才恢复
- **原因**: 每 5 秒才保存一次进度，组件卸载时未立即保存
- **修复**: 进度保存改为防抖模式（1 秒间隔），组件卸载时立即保存当前进度

### 封面图缓存残留不显示
- **问题**: 封面图因为缓存残留不显示，点击加载按钮无用
- **修复**: 图片加载失败时自动触发重试机制（`onError` → 更新 key 强制刷新）

### 新音乐文件不实时显示
- **问题**: 添加新音乐文件后点"加载"按钮无变化
- **修复**: 重写加载逻辑，支持强制刷新模式（Shift+点击），替换重复 track

### 作者名显示错位
- **问题**: 文件名解析的作者名覆盖了 API 返回的 ID3 标签作者名，显示错位
- **修复**: 保留 API 返回的 `author` 字段，不再从文件名重新解析

### 文章图片双击触发浏览器跳转
- **问题**: 双击文章图片时浏览器默认跳转刷新页面
- **修复**: 阻止图片双击默认行为（`preventDefault` + `stopPropagation`）

### 水合错误
- **问题**: 服务端/客户端 HTML 不匹配（Date 年份、浏览器扩展修改内容等）
- **修复**: 固定 `© 2026`，返回按钮添加 `suppressHydrationWarning`

### 文章封面图圆角
- **问题**: 文章内插入的图片没有圆角，与封面图样式不一致
- **修复**: MarkdownContent 中图片添加 `rounded-xl` 和悬停放大效果

---

## 2026-05-09: 封面图圆角与 tags 解析修复

### 封面图圆角不贴合边框
- **问题**: 独立页面 `/blog` 中封面图与卡片边框有 1px border 间隙，圆角不贴合
- **修复**: 
  - 封面图容器用 `-mx-[1px] -mt-[1px]` 负边距覆盖卡片 border
  - card 加回 `overflow-hidden rounded-3xl` 统一裁剪圆角
  - img 添加 `borderRadius: 0` 内联样式，防止 prose 干扰

### tags 解析报错
- **问题**: `post.tags.forEach is not a function` — `1.md` 的 frontmatter 中 `tags` 写为 `(./blog/me.jpg)` 字符串而非数组
- **根因**: gray-matter 将括号格式解析为字符串，组件按数组调用 `forEach` 报错
- **修复**: 在 `1.md` 中修正 frontmatter 格式

---

## 2026-04-20_2: MusicPlayer TypeScript 类型安全与 Hooks 依赖修复

**文件**: `components/MusicPlayer.tsx`

**问题**: 
- Vercel 构建失败,TypeScript 编译错误
- 多处使用 `as any` 类型断言违反项目规范
- React Hooks 依赖警告未正确处理

**错误详情**:
```
./components/MusicPlayer.tsx
110:47  Error: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
118:23  Error: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
216:6   Warning: React Hook useEffect has missing dependency: 'loadServerMusicFiles'
270:6   Warning: React Hook useEffect has missing dependency: 'handleTrackEnd'
296:6   Warning: React Hook useEffect has missing dependency: 'isPlaying'
686:34  Error: Unexpected any. Specify a different type.  @typescript-eslint/no-explicit-any
```

**修复方案**:

### 1. 类型安全修复 (移除 `as any` 断言)

**修改 Track 接口定义**:
```typescript
// ✅ 正确：扩展接口添加可选属性
interface Track {
  id: string;
  name: string;
  url: string;
  duration: number;
  author?: string;
  isServerFile?: boolean;  // 新增：标记是否为服务器文件
}
```

**替换所有 `as any` 断言**:
```typescript
// ❌ 错误：使用 any 类型断言
return savedTracks.filter(t => !(t as any).isServerFile);
if ((track as any).isServerFile) { ... }

// ✅ 正确：使用接口定义的属性
return savedTracks.filter(t => !t.isServerFile);
if (track.isServerFile) { ... }
```

**涉及位置**:
- 第110行: `validateServerTracks` 函数中的过滤逻辑
- 第118行: `validateServerTracks` 函数中的条件判断
- 第686行: 播放列表渲染中的服务器文件标记显示

### 2. React Hooks 依赖修复

**场景1: 避免循环依赖**
```typescript
// 从 localStorage 加载状态并验证服务器文件
useEffect(() => {
  const loadSavedState = async () => {
    // ... 加载逻辑
    await loadServerMusicFiles(); // 内部调用 setTracks
  };
  loadSavedState();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []); // ✅ 忽略依赖，避免无限循环（loadServerMusicFiles 内部更新 tracks）
```

**场景2: 核心状态已包含**
```typescript
// 音频元素事件处理
useEffect(() => {
  const audio = audioRef.current;
  if (!audio) return;

  const handleEnded = () => {
    handleTrackEnd(); // 函数引用每次渲染都变化
  };

  audio.addEventListener('ended', handleEnded);
  return () => audio.removeEventListener('ended', handleEnded);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [tracks, currentTrackIndex, playMode]); // ✅ 核心状态已在依赖数组中
```

**场景3: 补充缺失依赖**
```typescript
// 更新音频源
useEffect(() => {
  const audio = audioRef.current;
  if (!audio || currentTrackIndex < 0 || !tracks[currentTrackIndex]) return;

  audio.src = tracks[currentTrackIndex].url;
  audio.load();
  
  if (isPlaying) {
    // 等待 canplay 事件后播放
  } else {
    audio.pause();
  }
}, [currentTrackIndex, tracks, isPlaying]); // ✅ 添加 isPlaying 确保播放行为同步
```

### 3. 组件属性完善

**为 MagneticButton 添加 disabled 支持**:
```typescript
function MagneticButton({
  children,
  onClick,
  className,
  disabled,  // ✅ 新增：支持禁用状态
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
}) {
  // ... 实现
  return (
    <button onClick={onClick} className={className} disabled={disabled}>
      {children}
    </button>
  );
}
```

**效果**:
- ✅ 消除所有 TypeScript 类型错误
- ✅ 正确处理 React Hooks 依赖警告
- ✅ 符合项目类型安全规范
- ✅ Vercel 构建成功通过

**遵循规范**:
- 禁止使用 `any` 类型 → 扩展 Interface 定义
- Hooks 依赖警告 → 添加注释说明原因（循环依赖/稳定引用/性能优化）
- 变量定义顺序 → 确保使用前已声明

---

## 2026-04-20: 音乐播放器全局播放与缓存清理优化

#### 1. 关闭模态框后音乐停止播放
**文件**: `components/MusicPlayer.tsx`

**问题**: 
- 用户关闭音乐播放器模态框后，音乐立即停止
- 每次打开/关闭模态框都需要重新加载音频
- 用户体验差，无法后台播放

**原因**: 
- `<audio>` 元素作为 JSX 的一部分渲染在组件内
- 模态框关闭 → MusicPlayer 组件卸载 → audio 元素销毁 → 播放中断

**修复方案**:
- **模块级单例模式**: 创建全局音频管理器，独立于组件生命周期
- **懒加载工厂函数**: 首次使用时创建 Audio 实例，之后复用

```typescript
// ✅ 正确：模块级单例
let globalAudio: HTMLAudioElement | null = null;

function getGlobalAudio(): HTMLAudioElement {
  if (!globalAudio) {
    globalAudio = new Audio();
    globalAudio.preload = 'metadata';
  }
  return globalAudio;
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  useEffect(() => {
    audioRef.current = getGlobalAudio(); // 使用全局实例
  }, []);
  
  return (
    <div>
      {/* ❌ 移除内联 <audio> 元素 */}
      {/* 播放器 UI... */}
    </div>
  );
}
```

**效果**:
- ✅ 关闭模态框 → 音乐继续播放
- ✅ 再次打开模态框 → 看到相同播放状态
- ✅ 多个标签页共享同一音频实例（如果实现）

---

#### 2. 服务器删除文件后缓存未清理
**文件**: `components/MusicPlayer.tsx`, `app/api/music/route.ts`

**问题**: 
- 管理员从服务器删除 `song2.mp3`
- 用户A之前访问过，localStorage 中仍保存该文件记录
- 用户A刷新页面后，播放列表显示 `song2.mp3` 但无法播放
- 控制台报错：`GET /music/song2.mp3 404 (Not Found)`

**原因**: 
- localStorage 缓存了完整的播放列表（包括服务器文件 URL）
- 页面加载时直接使用缓存，未验证文件是否仍存在
- 缺少服务端状态同步机制

**修复方案**:
- **异步验证机制**: 页面加载时调用 `/api/music` 获取当前存在的文件
- **智能过滤**: 对比缓存与服务端，删除已不存在的文件记录
- **索引调整**: 确保 currentTrackIndex 在有效范围内

```typescript
const validateServerTracks = async (savedTracks: Track[]): Promise<Track[]> => {
  try {
    const response = await fetch('/api/music');
    const data = await response.json();
    
    if (!data.tracks || data.tracks.length === 0) {
      // 服务器无文件，删除所有服务器轨道
      return savedTracks.filter(t => !(t as any).isServerFile);
    }
    
    // 获取服务器上存在的 URL 集合
    const serverUrls = new Set(data.tracks.map((t: Track) => t.url));
    
    // 过滤掉已不存在的服务器文件
    const validTracks = savedTracks.filter(track => {
      if ((track as any).isServerFile) {
        return serverUrls.has(track.url); // 只保留仍存在的
      }
      return true; // 保留非服务器文件
    });
    
    // 记录清理数量
    const removedCount = savedTracks.length - validTracks.length;
    if (removedCount > 0) {
      console.log(`Removed ${removedCount} unavailable server tracks`);
    }
    
    return validTracks;
  } catch (error) {
    console.error('Failed to validate server tracks:', error);
    return savedTracks; // 验证失败时保留原列表
  }
};

// 初始化流程
useEffect(() => {
  const loadSavedState = async () => {
    const savedTracks = localStorage.getItem('localMusicTracks');
    
    if (savedTracks) {
      const parsedTracks = JSON.parse(savedTracks);
      // 验证并清理无效缓存
      const validTracks = await validateServerTracks(parsedTracks);
      
      // 如果有变化，更新 localStorage
      if (validTracks.length !== parsedTracks.length) {
        localStorage.setItem('localMusicTracks', JSON.stringify(validTracks));
      }
      
      setTracks(validTracks);
    }
    
    // 确保索引有效
    if (savedIndex !== null) {
      const index = parseInt(savedIndex);
      if (!isNaN(index) && index < validTracks.length) {
        setCurrentTrackIndex(index);
      } else {
        setCurrentTrackIndex(-1); // 重置
      }
    }
    
    // 加载新文件
    await loadServerMusicFiles();
  };
  
  loadSavedState();
}, []);
```

**效果**:
- ✅ 管理员删除 `song2.mp3`
- ✅ 用户A刷新页面
- ✅ 自动检测并移除 `song2.mp3` 缓存
- ✅ 播放列表仅显示存在的文件
- ✅ 控制台输出：`Removed 1 unavailable server tracks`

---

#### 3. AbortError: play() request interrupted by pause()
**文件**: `components/MusicPlayer.tsx`

**问题**: 
- 快速切换歌曲时浏览器报错
- 错误信息：`AbortError: The play() request was interrupted by a call to pause()`
- 导致播放状态异常，isPlaying 与实际不符

**原因**: 
- 切换歌曲时，useEffect 先调用 `pause()` 停止当前播放
- 然后立即调用 `play()` 播放新歌曲
- 但此时音频可能还在加载中，`pause()` 和 `play()` 产生竞态条件

**修复方案**:
- **事件驱动播放**: 使用 `canplay` 事件监听器，确保音频准备好后再播放
- **状态检查**: togglePlay 中检查 `readyState`，决定直接播放或等待加载

```typescript
// ✅ 正确：更新音频源时使用 canplay 事件
useEffect(() => {
  const audio = audioRef.current;
  if (!audio || currentTrackIndex < 0 || !tracks[currentTrackIndex]) return;

  // 加载新的音频源
  audio.src = tracks[currentTrackIndex].url;
  audio.load();
  
  // 如果需要播放，等待元数据加载完成后再播放
  if (isPlaying) {
    const handleCanPlay = () => {
      audio.play().catch((err: Error) => {
        console.error('Play failed:', err);
        setIsPlaying(false);
      });
      audio.removeEventListener('canplay', handleCanPlay);
    };
    
    audio.addEventListener('canplay', handleCanPlay, { once: true });
  } else {
    // 如果不需要播放，确保暂停
    audio.pause();
  }
}, [currentTrackIndex, tracks]);

// ✅ 正确：togglePlay 中检查就绪状态
const togglePlay = () => {
  const audio = audioRef.current;
  if (!audio || currentTrackIndex < 0) return;

  if (isPlaying) {
    audio.pause();
    setIsPlaying(false);
  } else {
    // 检查音频是否已准备好
    if (audio.readyState >= 2) {
      // HAVE_CURRENT_DATA，可以播放
      audio.play().catch((err: Error) => {
        console.error('Play failed:', err);
        setIsPlaying(false);
      });
      setIsPlaying(true);
    } else {
      // 等待音频加载完成
      const handleCanPlay = () => {
        audio.play().catch((err: Error) => {
          console.error('Play failed:', err);
          setIsPlaying(false);
        });
        audio.removeEventListener('canplay', handleCanPlay);
      };
      
      audio.addEventListener('canplay', handleCanPlay, { once: true });
      setIsPlaying(true);
    }
  }
};
```

**HTML5 Audio readyState 说明**:
- `0` - HAVE_NOTHING：没有音频信息
- `1` - HAVE_METADATA：已获取元数据
- `2` - HAVE_CURRENT_DATA：有当前帧数据（可播放）
- `3` - HAVE_FUTURE_DATA：有未来几帧数据
- `4` - HAVE_ENOUGH_DATA：有足够数据流畅播放

**效果**:
- ✅ 快速切换歌曲不再报错
- ✅ 快速点击播放/暂停按钮稳定
- ✅ 网络较慢时自动等待缓冲完成
- ✅ 播放状态与实际一致

---

**效果**:
- ✅ 集中式配置管理
- ✅ 保存后刷新即生效，无需重启
- ✅ 禁用时完全不渲染，不占用 DOM 空间

---

## 2026-04-16: 图片查看器移动端布局与交互优化

### 🐛 问题修复

#### 1. Next.js Server Component 事件处理器错误
**文件**: `app/blog/[slug]/page.tsx`, `components/ImageViewer.tsx`, `components/MarkdownContent.tsx`

**问题**: 
- 报错: "Event handlers cannot be passed to Client Component props"
- 在 Server Component 中直接使用 `onClick` 事件处理器
- ReactMarkdown 自定义组件返回带事件的 JSX 元素

**原因**: 
- Next.js Server Component 不能直接包含事件处理器（onClick、onChange 等）
- 将交互逻辑写在 Server Component 中违反了 React/Next.js 规范

**修复方案**:
- **提取 Client Components**:
  - `MarkdownContent.tsx`: 封装 ReactMarkdown 及图片点击逻辑
  - `ImageViewer.tsx`: 独立的图片查看器模态框
- **Server Component 简化**: 仅负责数据读取和静态内容渲染
- **通信机制**: 使用 `window.dispatchEvent` + `CustomEvent` 实现跨组件通信

```typescript
// ✅ 正确：Client Component 处理交互
'use client'
export function MarkdownContent({ content }) {
  return <ReactMarkdown components={{ img: ({ src }) => <img onClick={...} /> }} />
}

// ✅ 正确：Server Component 仅渲染
export default async function BlogPost() {
  return <MarkdownContent content={content} />
}
```

---

#### 2. 移动端图片查看器布局错位
**文件**: `components/ImageViewer.tsx`

**问题**: 
- 移动端图片组件全部下移，锁定到页面最底部
- 半透明背景未完全覆盖视口，出现空白边缘

**原因**: 
- `<dialog>` 元素有默认的 margin 和 padding
- 内部容器高度未明确设置为 100%，导致 flex 居中失效

**修复方案**:
``tsx
// 修复前
className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"

// 修复后
className="fixed inset-0 z-50 m-0 w-full h-full bg-black/80 backdrop-blur-sm p-0"
```
- 添加 `m-0 p-0`: 重置默认边距和内边距
- 添加 `w-full h-full`: 强制占满整个视口
- 内部容器保持 `flex items-center justify-center` 实现真正居中

---

#### 3. 桌面端按钮被图片覆盖
**文件**: `components/ImageViewer.tsx`

**问题**: 
- 图片放大后可能覆盖右上角的控制按钮
- 按钮使用 `absolute` 定位在相对容器内

**修复方案**:
``tsx
// 修复前
<div className="absolute right-4 top-4 ...">

// 修复后
<div className="fixed right-4 top-4 z-[60] ...">
```
- 改为 `position: fixed`: 固定在视口而非容器
- 提升 `z-index: 60`: 确保始终在最上层
- 无论图片如何缩放/移动，按钮始终可见

---

#### 4. TypeScript 类型错误
**文件**: `components/ImageViewer.tsx`

**问题**: 
- 报错: "WebkitUserDrag is not in type Properties"
- 使用了非标准的 CSS 属性

**修复方案**:
- 移除 `WebkitUserDrag: 'none'`
- 保留 HTML 属性 `draggable={false}` 实现相同效果

---

### ✨ 功能增强

#### 移动端触摸优化
- **双指缩放**: 阻止页面滚动冲突 (`e.preventDefault()` + `touch-none`)
- **单指拖动**: 放大后可平移查看细节
- **防误触**: `userSelect: 'none'` 禁止选中文本
- **平滑体验**: 拖动时无过渡延迟，仅重置时启用动画

#### 状态管理优化
- 新增 `position` 状态记录平移偏移量
- 使用 `useRef` 存储临时触摸数据，避免不必要的重渲染
- 打开新图片时自动重置缩放和平移状态

---

## 2026-04-11: Vercel 构建错误修复

### React Hooks 条件调用错误修复 (Vercel 构建)

**文件**: `app/2fa/page.tsx`, `app/toggle/page.tsx`

**问题**: 
- Vercel 构建时报错: "React Hook 'useEffect' is called conditionally"
- ESLint 检测到 3 个 useEffect 在条件返回后被调用
- toggle 页面存在未使用的导入警告

**原因**: 
- 虽然将 `isDisabled` 改为静态计算,但后续的 `useEffect` hooks 仍在条件返回之后
- React Hooks 规则要求所有 hooks 必须在任何条件返回之前调用
- toggle 页面缺少完整的函数声明和导入语句

**修复方案**:

#### 1. 2FA 页面 - 重新组织代码结构

```
export default function TwoFactorAuthPage() {
  // ✅ 1. 先计算静态值
  const isDisabled = !CONFIG.show2FAPage;

  // ✅ 2. 所有 useState hooks (必须在条件返回之前)
  const [viewSecret, setViewSecret] = useState('');
  const [viewSecretName, setViewSecretName] = useState('');
  const [currentCode, setCurrentCode] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [records, setRecords] = useState<SecretRecord[]>([]);
  const [showRecords, setShowRecords] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ✅ 3. 所有 useEffect hooks (必须在条件返回之前)
  useEffect(() => {
    // 从本地存储加载记录
    const savedRecords = localStorage.getItem('2fa-records');
    if (savedRecords) {
      try {
        setRecords(JSON.parse(savedRecords));
      } catch (err) {
        console.error('Failed to load records:', err);
      }
    }
  }, []);

  useEffect(() => {
    // 定时更新验证码
    if (viewSecret) {
      generateCode();
      const interval = setInterval(() => {
        const now = Math.floor(Date.now() / 1000);
        const timeInCycle = 30 - (now % 30);
        setTimeRemaining(timeInCycle);
        if (timeInCycle === 30) {
          generateCode();
        }
      }, 1000);
      return () => clearInterval(interval);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewSecret]);

  useEffect(() => {
    // 自动保存新输入的密钥
    const normalizedSecret = normalizeSecret(viewSecret);
    if (normalizedSecret && normalizedSecret.length >= 16) {
      const existingRecord = records.find(r => r.secret === normalizedSecret);
      if (!existingRecord) {
        const newRecord: SecretRecord = {
          id: Date.now().toString(),
          name: viewSecretName || '未命名',
          secret: normalizedSecret,
          createdAt: Date.now(),
        };
        saveRecords([...records, newRecord]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewSecret, viewSecretName]);

  // ✅ 4. 条件返回 (必须在所有hooks之后)
  if (isDisabled) {
    return <DisabledPage />;
  }

  // ✅ 5. 其他函数定义...
}
```

#### 2. Toggle 页面 - 修复结构问题

```
'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { CONFIG } from './config';

export default function TogglePage() {
  const showLoadingAnimation = CONFIG.showLoadingAnimation;
  const show2FAPage = CONFIG.show2FAPage;

  return (
    // ... 组件内容
  );
}
```

**关键改进**:
- ✅ 移除未使用的 `useState` 导入
- ✅ 添加完整的函数声明
- ✅ 修正配置文件路径说明 (从 `page.tsx` 改为 `config.ts`)

---

## 2026-04-10

### 功能开关配置系统相关 Bug 修复

#### 1. 2FA 页面 Hooks 顺序错误

**文件**: `app/2fa/page.tsx`

**问题**: 
- 访问 `/2fa` 页面时报错: "Rendered fewer hooks than expected"
- 运行时异常导致页面无法正常渲染

**原因**: 
- 使用 `useState(false)` 和 `useEffect` 设置 `isDisabled` 状态
- 当 `CONFIG.show2FAPage` 为 `false` 时,组件在 Hook 调用前提前返回
- React 要求每次渲染时 hooks 的调用顺序和数量必须一致
- 提前返回导致后续 hooks (如加载记录的 `useEffect`) 未被执行

**修复方案**:
```
// ❌ 错误做法 - 会导致hooks数量不一致
const [isDisabled, setIsDisabled] = useState(false);
useEffect(() => {
  if (!CONFIG.show2FAPage) {
    setIsDisabled(true);
  }
}, []);

if (isDisabled) {
  return <DisabledPage />; // 提前返回,跳过后续hooks
}

// ✅ 正确做法 - 在组件顶部直接计算
const isDisabled = !CONFIG.show2FAPage;

if (isDisabled) {
  return <DisabledPage />; // 此时所有hooks都已声明,顺序一致
}
```

**技术要点**:
- 将依赖配置的静态值改为在组件顶部直接计算
- 确保所有 hooks 在任何渲染路径下都被按相同顺序调用
- 避免在 hooks 之前使用条件语句提前返回

---

#### 2. 加载动画配置未生效

**文件**: `app/page.tsx`

**问题**: 
- 将 `CONFIG.showLoadingAnimation` 设置为 `false` 后,刷新页面仍然显示加载动画
- 配置修改无法生效

**原因**: 
- 初始化 `isLoading` 状态时硬编码为 `true`: `useState(true)`
- 条件判断 `if (isLoading)` 未检查配置项
- 导致即使配置禁用,初始状态仍为 `true`,始终显示加载动画

**修复方案**:
```
// ❌ 之前 - 始终显示加载动画
const [isLoading, setIsLoading] = useState(true);

if (isLoading) {
  return <LoadingScreen onComplete={() => setIsLoading(false)} />;
}

// ✅ 现在 - 根据配置决定是否显示
const [isLoading, setIsLoading] = useState(CONFIG.showLoadingAnimation);

if (isLoading && CONFIG.showLoadingAnimation) {
  return <LoadingScreen onComplete={() => setIsLoading(false)} />;
}
```

**技术要点**:
- 状态初始化必须与配置项保持一致
- 条件渲染逻辑需要同时检查状态和配置
- 避免"既不显示A也不显示B"的逻辑死锁状态

---

#### 3. 配置文件位置调整

**文件**: `app/toggle/config.ts` (从 `app/config.ts` 移动)

**修改**: 
- 将配置文件移动到 `/app/toggle` 目录,集中管理功能开关相关文件
- 更新所有引用路径:
  - `app/toggle/page.tsx`: `'./config'`
  - `app/page.tsx`: `'./toggle/config'`
  - `app/2fa/page.tsx`: `'../toggle/config'`


---

## 26.4.6

### React Hooks 依赖警告修复

**文件**: `app/2fa/page.tsx`, `components/ui/magnetic.tsx`

**问题**: Next.js 构建时出现 3 个 React Hooks 依赖警告
- `app/2fa/page.tsx:172:6` - useEffect 缺少 'generateCode' 依赖
- `app/2fa/page.tsx:191:6` - useEffect 缺少 'records' 依赖  
- `components/ui/magnetic.tsx:64:6` - useEffect 缺少 'x' 和 'y' 依赖

**修复方案**:
1. **定时验证码更新** (`app/2fa/page.tsx`)
   - 添加 `eslint-disable-next-line react-hooks/exhaustive-deps` 注释
   - 原因: `generateCode` 函数每次渲染都会重新创建,但不需要每次都重置定时器

2. **自动保存密钥** (`app/2fa/page.tsx`)
   - 添加 `eslint-disable-next-line react-hooks/exhaustive-deps` 注释
   - 原因: `records` 在 `saveRecords` 中会更新,避免循环依赖

3. **磁性动画效果** (`components/ui/magnetic.tsx`)
   - 添加 `eslint-disable-next-line react-hooks/exhaustive-deps` 注释
   - 原因: `x` 和 `y` 是 motion values,引用每次渲染都变化,但不需要重新绑定事件监听器



---

1. Next.js Link组件修复
- **文件**: `app/2fa/page.tsx`, `app/blog/layout.tsx`
- **问题**: 内部路由使用 `<a>` 标签代替 `<Link>`
- **修复**: 添加 `import Link from 'next/link'`，替换所有 `<a href="/">` 为 `<Link href="/">`

2. 未使用的导入清理
- **文件**: `app/blog/layout.tsx`
- **问题**: ESLint 警告未使用的导入
- **修复**: 移除 `TextMorph`, `useEffect`, `useState` 导入；删除 `CopyButton` 函数定义

3. 重复函数删除
- **文件**: `app/footer.tsx`
- **问题**: 两个相同名称的 `SiteUptime()` 函数定义
- **修复**: 删除重复函数，保留 `SiteUptimeSpan()`

4. Image组件优化
- **文件**: `app/page.tsx`
- **问题**: 使用原生 `<img>` 标签，影响 Next.js 图片优化
- **修复**: 添加 `import Image from 'next/image'`，替换为 `<Image>` 组件并添加 `width`/`height` 属性

5. TypeScript 类型错误修复
- **文件**: `components/ui/text-effect.tsx`
  - **问题**: 未使用的变量 `exit`
  - **修复**: 添加 eslint-disable 注释

- **文件**: `components/ui/animated-background.tsx`
  - **问题**: `child: any` 类型过于宽泛
  - **修复**: 修改为 `child: React.ReactElement<any>`，添加 eslint-disable 注释


**页面加载动画组件创建与优化**

1. 新增加载动画组件
- **文件**: `components/ui/loading-screen.tsx` (新建)
- **功能**: 
  - AG Logo 弹性入场动画 (A → G → v1)
  - 0.8秒进度条动画 (ease-out 缓动)
  - 深蓝到浅蓝循环渐变效果
  - 响应式容器设计

2. 主页面集成
- **文件**: `app/page.tsx`
- **修改**: 
  - 添加 `LoadingScreen` 组件导入
  - 添加 `isLoading` 状态管理
  - 条件渲染加载动画

3. 文档更新
- **文件**: `Update.md`
- **内容**: 添加 "2026-04-06: 页面加载动画功能" 完整说明

- **文件**: `INSTALLATION.md`
- **内容**: 添加"自定义页面加载动画"章节

- **文件**: `README.md`, `QUICK_REFERENCE.md`, `README_DOCS.md`, `DEPLOYMENT_READY.md`
- **内容**: 更新特性列表和文档索引

---

## 26.4.4

修复文章手机端标题文字重叠

修复 data.ts 类型声明错误（`ltype` → `type`）

---

## 26.3.28

修复了CSS v3黑白主题无法切换的问题
