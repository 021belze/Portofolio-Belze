import { useEffect, useState } from 'react'

const ZONE = { timeZone: 'Asia/Jakarta' }
const clock = new Intl.DateTimeFormat('id-ID', { ...ZONE, hour: '2-digit', minute: '2-digit' })
const day = new Intl.DateTimeFormat('id-ID', { ...ZONE, weekday: 'long', day: 'numeric', month: 'long' })
const read = () => {
  const now = new Date()
  return { time: clock.format(now), date: day.format(now) }
}

export default function Clock({ withDate = false, className = '' }) {
  const [now, setNow] = useState(read)

  useEffect(() => {
    const id = setInterval(() => setNow(read()), 5000)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      <time className={className}>{now.time}</time>
      {withDate && <p className="card-lead mt-3">{now.date}</p>}
    </>
  )
}
