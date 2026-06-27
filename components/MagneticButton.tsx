'use client'

import React from 'react'
import { Magnetic } from '@/components/ui/magnetic'

// 同时支持 button 和 a 标签的磁吸按钮
export function MagneticButton({
  children,
  onClick,
  href,
  className = '',
  disabled,
  title,
}: {
  children: React.ReactNode
  onClick?: (e: React.MouseEvent) => void
  href?: string
  className?: string
  disabled?: boolean
  title?: string
}) {
  const [isMobile, setIsMobile] = React.useState(false)
  React.useEffect(() => { setIsMobile(window.innerWidth < 768) }, [])

  const shared = { className, disabled, title, onClick: href ? undefined : onClick }

  if (isMobile) {
    if (href) return <a href={href} {...shared}>{children}</a>
    return <button {...shared}>{children}</button>
  }

  return (
    <Magnetic springOptions={{ bounce: 0 }} intensity={0.3}>
      {href ? <a href={href} {...shared}>{children}</a> : <button {...shared}>{children}</button>}
    </Magnetic>
  )
}
