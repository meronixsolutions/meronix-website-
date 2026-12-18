'use client'

import { useEffect, useState } from 'react'

/** Live clock for Pune, shown in the footer. Renders a stable placeholder on the server. */
export function PuneClock() {
  const [time, setTime] = useState<string | null>(null)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {time ?? '--:--'} IST
    </span>
  )
}
