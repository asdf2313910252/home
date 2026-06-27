import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { secret } = await request.json()

    if (!secret) {
      return NextResponse.json({ error: 'Secret is required' }, { status: 400 })
    }

    // speakeasy 是 CJS 包，需要 dynamic import
    const speakeasy = await import('speakeasy')
    const code = speakeasy.totp({
      secret,
      encoding: 'base32',
    })

    return NextResponse.json({ code })
  } catch (error) {
    console.error('Error generating code:', error)
    return NextResponse.json(
      { error: 'Failed to generate code' },
      { status: 500 },
    )
  }
}
