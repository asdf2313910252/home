import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'

export const dynamic = 'force-dynamic'

export async function GET() {
  const tracksPath = path.join(process.cwd(), 'public/music/tracks.json')

  try {
    if (!fs.existsSync(tracksPath)) {
      return NextResponse.json({ tracks: [] })
    }

    const raw = fs.readFileSync(tracksPath, 'utf-8')
    const data = JSON.parse(raw)

    return NextResponse.json({ tracks: data.tracks || [] })
  } catch {
    return NextResponse.json({ tracks: [] })
  }
}
