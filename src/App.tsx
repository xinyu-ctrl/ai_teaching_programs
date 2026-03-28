import { useState, useCallback } from 'react'
import LearningMode from './components/LearningMode'
import PracticeMode from './components/PracticeMode'
import Confetti from './components/Confetti'

type Mode = 'home' | 'learning' | 'practice'

function App() {
  const [mode, setMode] = useState<Mode>('home')
  const [showConfetti, setShowConfetti] = useState(false)

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 3000)
  }, [])

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <BackgroundDecorations />
      {showConfetti && <Confetti />}

      {mode === 'home' && (
        <HomeScreen
          onStartLearning={() => setMode('learning')}
          onStartPractice={() => setMode('practice')}
        />
      )}
      {mode === 'learning' && (
        <LearningMode onBack={() => setMode('home')} onSuccess={triggerConfetti} />
      )}
      {mode === 'practice' && (
        <PracticeMode onBack={() => setMode('home')} onSuccess={triggerConfetti} />
      )}
    </div>
  )
}

function BackgroundDecorations() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="bubble animate-float"
          style={{
            width: `${60 + i * 25}px`,
            height: `${60 + i * 25}px`,
            left: `${8 + i * 15}%`,
            top: `${15 + (i % 3) * 25}%`,
            animationDelay: `${i * 0.4}s`,
            background: `radial-gradient(circle at 30% 30%, rgba(255, 107, 107, 0.25), rgba(78, 205, 196, 0.15))`,
          }}
        />
      ))}
      {['⭐', '🌈', '🎀', '💖', '✨'].map((emoji, i) => (
        <div
          key={`e-${i}`}
          className="absolute text-3xl animate-float"
          style={{
            left: `${5 + i * 20}%`,
            top: `${10 + (i % 3) * 30}%`,
            animationDelay: `${i * 0.6}s`,
          }}
        >
          {emoji}
        </div>
      ))}
    </div>
  )
}

function HomeScreen({
  onStartLearning,
  onStartPractice,
}: {
  onStartLearning: () => void
  onStartPractice: () => void
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative z-10">
      <div className="text-center mb-10 animate-bounce-in">
        <h1 className="text-5xl md:text-7xl font-black mb-3">
          <span className="rainbow-text">进位加法</span>
        </h1>
        <p className="text-2xl md:text-3xl text-foreground/70">小课堂</p>
        <p className="text-lg md:text-xl text-foreground/50 mt-2">
          学会竖式计算，轻松搞定进位！
        </p>
      </div>

      <div className="mb-10 animate-float">
        <div className="text-8xl">🧮</div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl w-full px-4">
        <div
          className="step-card cursor-pointer hover:scale-105 transition-transform animate-slide-up"
          onClick={onStartLearning}
        >
          <div className="text-6xl mb-4 text-center">📚</div>
          <h2 className="text-2xl font-bold text-center mb-2" style={{ color: '#FF6B6B' }}>
            学一学
          </h2>
          <p className="text-center text-foreground/70">
            看看竖式加法怎么算，一步一步跟着来
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <span className="text-2xl">1️⃣</span>
            <span className="text-2xl">➕</span>
            <span className="text-2xl">2️⃣</span>
          </div>
        </div>

        <div
          className="step-card cursor-pointer hover:scale-105 transition-transform animate-slide-up"
          style={{ animationDelay: '0.2s' }}
          onClick={onStartPractice}
        >
          <div className="text-6xl mb-4 text-center">🎯</div>
          <h2 className="text-2xl font-bold text-center mb-2" style={{ color: '#4ECDC4' }}>
            练一练
          </h2>
          <p className="text-center text-foreground/70">
            自己动手算一算，成为加法小达人
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <span className="text-2xl">✏️</span>
            <span className="text-2xl">🏆</span>
            <span className="text-2xl">🎉</span>
          </div>
        </div>
      </div>

      <div
        className="mt-10 px-8 py-4 rounded-3xl shadow-lg animate-slide-up"
        style={{ animationDelay: '0.4s', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(8px)' }}
      >
        <p className="text-lg text-center text-foreground/70">
          💡 例如：
          <span className="font-black text-xl" style={{ color: '#5B8DEF' }}>48</span>
          {' + '}
          <span className="font-black text-xl" style={{ color: '#A29BFE' }}>39</span>
          {' = '}
          <span className="font-black text-xl" style={{ color: '#4ECDC4' }}>87</span>
          {'  '}个位 8+9=17，写7进1！
        </p>
      </div>
    </div>
  )
}

export default App
