// @ts-check
// 构建时音乐清单生成脚本
// 扫描 public/music/ 下的音频文件，提取元数据，生成 tracks.json
// 避免 Vercel 将大文件打包进 Serverless Function

import fs from 'node:fs'
import path from 'node:path'
import { parseFile } from 'music-metadata'

const MUSIC_DIR = path.join(process.cwd(), 'public/music')
const OUTPUT = path.join(process.cwd(), 'public/music/tracks.json')
const COVERS_DIR = path.join(process.cwd(), 'public/music/covers')

const AUDIO_EXTS = ['.mp3', '.flac', '.wav', '.ogg', '.m4a', '.aac']

/**
 * 从文件名中提取曲名和作者（__ 分隔约定）
 * 例：カラカラ__結束バンド.mp3 → { name: 'カラカラ', author: '結束バンド' }
 */
function parseFilename(filename) {
  const raw = filename.replace(/\.[^/.]+$/, '')
  const parts = raw.split('__')
  if (parts.length >= 2) {
    return {
      name: parts.slice(0, -1).join('__').trim(),
      author: parts[parts.length - 1].trim(),
    }
  }
  return { name: raw.trim(), author: '' }
}

async function main() {
  const start = Date.now()
  console.log('[music-manifest] Scanning:', MUSIC_DIR)

  if (!fs.existsSync(MUSIC_DIR)) {
    console.warn('[music-manifest] WARN: Music directory not found, skipping')
    fs.mkdirSync(MUSIC_DIR, { recursive: true })
    fs.writeFileSync(OUTPUT, JSON.stringify({ tracks: [] }, null, 2))
    return
  }

  const files = await fs.promises.readdir(MUSIC_DIR)
  const audioFiles = files.filter((f) => {
    const ext = path.extname(f).toLowerCase()
    return AUDIO_EXTS.includes(ext) && f !== 'tracks.json'
  })

  console.log(`[music-manifest] Found ${audioFiles.length} audio files`)

  const tracks = []

  for (const file of audioFiles) {
    const filePath = path.join(MUSIC_DIR, file)
    const ext = path.extname(file).toLowerCase()
    const id = file.replace(new RegExp(`${ext}$`), '').replace(/[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\-_]/g, '_')

    try {
      const metadata = await parseFile(filePath, { duration: true })
      const title = metadata.common.title || null
      const artist = metadata.common.artist || null
      const duration = metadata.format.duration || 0
      const picture = metadata.common.picture?.[0]

      let cover = null
      if (picture) {
        const extMap = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }
        const coverExt = extMap[picture.format] || '.jpg'
        const coverName = `${id}${coverExt}`
        const coverPath = path.join(COVERS_DIR, coverName)
        await fs.promises.mkdir(COVERS_DIR, { recursive: true })
        await fs.promises.writeFile(coverPath, picture.data)
        cover = `/music/covers/${coverName}`
      }

      const parsed = parseFilename(file)

      tracks.push({
        id,
        name: title || parsed.name,
        url: `/music/${file}`,
        duration: Math.round(duration),
        author: artist || parsed.author || undefined,
        isServerFile: true,
        cover,
      })

      console.log(`[music-manifest]   ✓ ${file} → ${title || parsed.name}${artist ? ` (${artist})` : ''}`)
    } catch (err) {
      // 解析失败时回退到文件名
      const parsed = parseFilename(file)
      tracks.push({
        id,
        name: parsed.name,
        url: `/music/${file}`,
        duration: 0,
        author: parsed.author || undefined,
        isServerFile: true,
        cover: null,
      })
      console.warn(`[music-manifest]   ⚠ ${file} → ${parsed.name} (parse failed: ${err.message})`)
    }
  }

  await fs.promises.writeFile(OUTPUT, JSON.stringify({ tracks }, null, 2))
  console.log(`[music-manifest] Done in ${Date.now() - start}ms (${tracks.length} tracks)`)
}

main().catch((err) => {
  console.error('[music-manifest] Fatal error:', err)
  process.exit(1)
})
