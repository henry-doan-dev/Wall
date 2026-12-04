import { useCallback, useEffect, useRef } from 'react'

// Tổng hợp tiếng dế bằng Web Audio API — không cần file âm thanh.
// Mỗi tiếng "cri" là 3–5 xung sóng sine tần số cao, lặp lại ngẫu nhiên.
const CRICKETS = [
  { freq: 4400, pan: -0.6, volume: 1 },
  { freq: 4750, pan: 0.5, volume: 0.6 },
]
const PULSE_GAP = 0.045
const LOOKAHEAD = 0.4

function scheduleChirp(ctx, out, t, { freq, pan, volume }) {
  const pulses = 3 + Math.floor(Math.random() * 3)
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  const panner = ctx.createStereoPanner()
  osc.type = 'sine'
  osc.frequency.value = freq + (Math.random() - 0.5) * 80
  panner.pan.value = pan
  gain.gain.setValueAtTime(0, t)
  for (let i = 0; i < pulses; i++) {
    const p = t + i * PULSE_GAP
    gain.gain.setValueAtTime(0, p)
    gain.gain.linearRampToValueAtTime(volume, p + 0.008)
    gain.gain.linearRampToValueAtTime(0, p + 0.03)
  }
  osc.connect(gain).connect(panner).connect(out)
  osc.start(t)
  osc.stop(t + pulses * PULSE_GAP + 0.05)
}

function nextDelay() {
  // Thỉnh thoảng con dế nghỉ lấy hơi
  if (Math.random() < 0.12) return 1.5 + Math.random() * 2.5
  return 0.35 + Math.random() * 0.35
}

export function useCricketSound() {
  const ctxRef = useRef(null)
  const timerRef = useRef(null)

  const start = useCallback(() => {
    if (timerRef.current) return
    if (!ctxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const master = ctx.createGain()
      master.gain.value = 0.02
      master.connect(ctx.destination)
      ctxRef.current = { ctx, master, state: CRICKETS.map(() => ({ next: 0 })) }
    }
    const { ctx, master, state } = ctxRef.current
    ctx.resume()
    state.forEach((s, i) => (s.next = ctx.currentTime + 0.1 + i * 0.2))
    timerRef.current = setInterval(() => {
      CRICKETS.forEach((c, i) => {
        const s = state[i]
        while (s.next < ctx.currentTime + LOOKAHEAD) {
          scheduleChirp(ctx, master, s.next, c)
          s.next += nextDelay()
        }
      })
    }, 100)
  }, [])

  // Tự bật ở lần tương tác đầu tiên (trình duyệt không cho tự phát âm thanh).
  // iOS Safari chỉ mở khoá âm thanh ở một số sự kiện (touchend/click), nên lắng nghe
  // nhiều loại và chỉ gỡ khi âm thanh đã thực sự chạy.
  useEffect(() => {
    const events = ['pointerdown', 'touchend', 'click', 'keydown']
    const removeAll = () => events.forEach((e) => window.removeEventListener(e, onGesture))
    function onGesture() {
      start()
      const ctx = ctxRef.current?.ctx
      ctx?.resume().then(() => ctx.state === 'running' && removeAll())
    }
    // Quay lại tab sau khi chuyển app (mobile hay tạm dừng âm thanh)
    const onVisible = () => {
      if (document.visibilityState === 'visible') ctxRef.current?.ctx.resume()
    }
    events.forEach((e) => window.addEventListener(e, onGesture))
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      removeAll()
      document.removeEventListener('visibilitychange', onVisible)
      clearInterval(timerRef.current)
      timerRef.current = null
      ctxRef.current?.ctx.close()
      ctxRef.current = null
    }
  }, [start])
}
