import type { PlaylistItem } from '@/lib/types'

// ============================================
// 功能开关配置 - 在此处直接修改 true/false 来控制功能
// ============================================
export const CONFIG: {
  showLoadingAnimation: boolean
  show2FAPage: boolean
  showMusicPlayer: boolean
  showBlogSection: boolean

  blogDisplayMode: 'floating' | 'page'
} = {
  showLoadingAnimation: false,  //页面加载动画开关 (true=启用, false=禁用)
  show2FAPage: true,  // 2FA 双重验证页面开关 (true=启用, false=禁用)
  showMusicPlayer: true,   // 音乐播放器开关 (true=启用, false=禁用)
  showBlogSection: true,   // 博客区域开关 (true=启用, false=禁用)
  blogDisplayMode: 'page',    // 博客列表展示模式: 'floating'=主页浮动弹窗, 'page'=独立页面
}
// ============================================

// ============================================
// 音乐播放器 - 歌单配置
// ============================================
// type: 'local'  = 读取 public/music/ 下的本地音乐文件
// type: 'netease' = 从网易云 API 拉取，需填写 playlistId（歌单 URL 中 id= 后面的数字）(https://music.163.com/m/playlist?id=17804949584中的17804949584)
export const MUSIC_PLAYLISTS: PlaylistItem[] = [
  { id: 'local', type: 'local' },
  { id: 'i', type: 'netease', playlistId: '18017952815' },
  // { id: 'netease-(数字)', type: 'netease', playlistId: '歌单ID' },
]
// ============================================
