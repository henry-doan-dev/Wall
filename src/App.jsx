import { useEffect, useRef, useState } from 'react'
import { useCricketSound } from './useCricketSound.js'

const MESSAGES = [
  'Đang tải nội dung... à mà không có nội dung nào cả.',
  'Developer đang bận... uống cà phê ☕',
  'Trang web này được làm từ 100% không khí nguyên chất.',
  'Bạn là vị khách thứ 1. Cũng là người duy nhất. 👋',
  'Nếu bạn nghe thấy tiếng dế kêu, đó là âm thanh chính thức của trang.',
  'Nội dung sẽ có... vào một ngày đẹp trời nào đó. 🌤️',
  'Chúng tôi đã tối ưu SEO cho từ khóa "không có gì".',
  'Tốc độ tải trang: cực nhanh. Vì có gì đâu mà tải.',
  'Bug count: 0. Feature count: cũng 0. Cân bằng hoàn hảo. ⚖️',
]

const SEARCH_REPLIES = [
  (q) => `Không tìm thấy "${q}". Thật ra là không tìm thấy gì luôn.`,
  (q) => `Đã lục tung database... à quên, không có database. "${q}" không tồn tại.`,
  (q) => `"${q}" à? Hỏi Google đi, ở đây trống trơn 🤷`,
  () => '0 kết quả trong 0.000 giây. Kỷ lục mới!',
  () => 'Đã tìm khắp nơi. Chỉ thấy một con dế. 🦗',
]

const LOADING_STEPS = [
  { at: 0, text: 'Đang khởi động máy chủ...' },
  { at: 20, text: 'Đang đánh thức developer...' },
  { at: 45, text: 'Đang tìm nội dung...' },
  { at: 70, text: 'Vẫn đang tìm...' },
  { at: 90, text: 'Gần xong rồi...' },
  { at: 99, text: 'Ơ... không có gì cả. Thử lại nhé! 😅' },
]

function useRotatingMessage(list, ms) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % list.length), ms)
    return () => clearInterval(id)
  }, [list.length, ms])
  return list[i]
}

function FakeLoader() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 99) return 0
        // chậm dần khi gần tới đích, cho đúng chất "sắp xong"
        const step = p < 70 ? 3 : p < 95 ? 1 : 0.25
        return Math.min(99, p + step)
      })
    }, 120)
    return () => clearInterval(id)
  }, [])
  const label = [...LOADING_STEPS].reverse().find((s) => progress >= s.at).text
  return (
    <div className="loader">
      <div className="loader-bar">
        <div className="loader-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="loader-text">
        <span>{label}</span>
        <span>{Math.floor(progress)}%</span>
      </div>
    </div>
  )
}

function RunawayButton({ onCaught }) {
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [dodges, setDodges] = useState(0)
  const btnRef = useRef(null)
  const pointerType = useRef('mouse')
  const tired = dodges >= 7

  const dodge = () => {
    if (tired) return
    // Giới hạn quãng né theo bề rộng màn hình để nút không chạy ra ngoài trên mobile
    const btnWidth = btnRef.current?.offsetWidth ?? 200
    const maxX = Math.max(0, Math.min(140, (window.innerWidth - btnWidth) / 2 - 12))
    const maxY = window.innerWidth < 560 ? 36 : 60
    let x, y
    do {
      x = (Math.random() * 2 - 1) * maxX
      y = (Math.random() * 2 - 1) * maxY
    } while (Math.hypot(x - pos.x, y - pos.y) < 50) // né phải đủ xa mới vui
    setPos({ x, y })
    setDodges((d) => d + 1)
  }

  return (
    <div className="runaway-zone">
      <button
        ref={btnRef}
        className="runaway"
        style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
        onPointerEnter={(e) => e.pointerType === 'mouse' && dodge()}
        onClick={() => {
          // Trên điện thoại không có hover, nên chạm vào thì nút mới né
          if (!tired && pointerType.current !== 'mouse') dodge()
          else onCaught()
        }}
      >
        {tired ? 'Thôi được rồi, bấm đi 😮‍💨' : dodges > 3 ? 'Không bắt được đâu! 😜' : 'Xem nội dung 👉'}
      </button>
    </div>
  )
}

function Crickets() {
  return (
    <div className="crickets" aria-hidden>
      <span className="chirp c1">cri cri...</span>
      <span className="chirp c2">cri...</span>
      <span className="chirp c3">cri cri cri</span>
    </div>
  )
}

function Tumbleweed() {
  return (
    <div className="desert" aria-hidden>
      <div className="tumbleweed">🌾</div>
      <div className="ground" />
    </div>
  )
}

function SpiderWeb() {
  return (
    <svg className="web" viewBox="0 0 120 120" aria-hidden>
      <g stroke="currentColor" fill="none" strokeWidth="0.8">
        {[0, 15, 30, 45, 60, 75, 90].map((a) => {
          const rad = (a * Math.PI) / 180
          return <line key={a} x1="0" y1="0" x2={Math.cos(rad) * 120} y2={Math.sin(rad) * 120} />
        })}
        {[25, 50, 75, 100].map((r) => (
          <path key={r} d={`M ${r} 0 Q ${r * 0.75} ${r * 0.75} 0 ${r}`} />
        ))}
      </g>
      <g className="spider">
        <line x1="70" y1="0" x2="70" y2="60" stroke="currentColor" strokeWidth="0.6" />
        <text x="62" y="70" fontSize="16">🕷️</text>
      </g>
    </svg>
  )
}

export default function App() {
  const message = useRotatingMessage(MESSAGES, 3500)
  const [modal, setModal] = useState(false)
  const [query, setQuery] = useState('')
  const [reply, setReply] = useState('')
  const [clicks, setClicks] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const replyIdx = useRef(0)
  useCricketSound()

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const search = (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) {
      setReply('Bạn tìm "không có gì"? Chúc mừng, bạn đã tìm thấy nó! 🎉')
      return
    }
    setReply(SEARCH_REPLIES[replyIdx.current % SEARCH_REPLIES.length](q))
    replyIdx.current++
  }

  const shout = () => {
    setClicks((c) => c + 1)
  }

  return (
    <main className="page">
      <SpiderWeb />
      <Crickets />

      <section className="hero">
        <div className="emoji-box">
          <span className="box">📦</span>
          <span className="fly">💨</span>
        </div>
        <h1>
          Chưa có gì ở đây cả<span className="dots">...</span>
        </h1>
        <p className="sub" key={message}>{message}</p>
      </section>

      <FakeLoader />

      <section className="stats">
        <div className="stat">
          <strong>0</strong>
          <span>bài viết</span>
        </div>
        <div className="stat">
          <strong>0</strong>
          <span>hình ảnh</span>
        </div>
        <div className="stat">
          <strong>{seconds}s</strong>
          <span>bạn đã nhìn vào hư vô</span>
        </div>
        <div className="stat">
          <strong>1</strong>
          <span>con dế 🦗</span>
        </div>
      </section>

      <form className="search" onSubmit={search}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Thử tìm gì đó xem..."
        />
        <button type="submit">🔍 Tìm</button>
      </form>
      <p className="reply" key={reply}>{reply}</p>

      <div className="actions">
        <RunawayButton onCaught={() => setModal(true)} />
        <button className="shout" onClick={shout}>
          Hét vào khoảng trống 🗣️
        </button>
      </div>
      {/* Luôn giữ chỗ sẵn để nội dung bên dưới không bị nhảy */}
      <div className="echo" aria-hidden>
        {clicks > 0 && (
          <div key={clicks}>
            <span>Alo?</span>
            <span>alo?</span>
            <span>alo...</span>
          </div>
        )}
      </div>
      <p className="tiny">
        {clicks >= 5 && `Bạn đã hét ${clicks} lần. Hàng xóm bắt đầu phàn nàn rồi đấy. 🏠`}
      </p>

      <Tumbleweed />

      <footer>
        © {new Date().getFullYear()} — Trang web trống nhất thế giới. Mọi quyền... cũng chưa có.
      </footer>

      {modal && (
        <div className="modal-bg" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-emoji">🫙</div>
            <h2>Tada! Đây là toàn bộ nội dung:</h2>
            <div className="empty-content" />
            <p>Đẹp chứ? Chúng tôi đã mất rất nhiều công sức để không làm gì.</p>
            <button onClick={() => setModal(false)}>Ok, tôi hiểu rồi 😔</button>
          </div>
        </div>
      )}
    </main>
  )
}
