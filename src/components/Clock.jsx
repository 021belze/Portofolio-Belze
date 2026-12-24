import { useEffect, useState } from 'react'

const format = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })
const now = () => format.format(new Date())

export default function Clock({ className }) {
  const [time, setTime] = useState(now)

  useEffect(() => {
    const id = setInterval(() => setTime(now()), 5000)
    return () => clearInterval(id)
  }, [])

  return <time className={className}>{time}</time>
}
