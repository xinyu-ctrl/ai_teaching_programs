import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, RotateCcw, Lightbulb } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Confetti from './Confetti'

interface Props {
  onBack: () => void
  onSuccess: () => void
}

interface Problem {
  a: number
  b: number
}

function generateProblem(): Problem {
  let a: number, b: number
  do {
    a = Math.floor(Math.random() * 80) + 10
    b = Math.floor(Math.random() * 80) + 10
  } while (
    a + b > 99 ||
    a + b < 20 ||
    (a % 10) + (b % 10) < 10 // must have carry
  )
  return { a, b }
}

// Steps: ones -> showCarry -> tens -> done
type Step = 'ones' | 'showCarry' | 'tens' | 'done'

export default function PracticeMode({ onBack, onSuccess }: Props) {
  const [problem, setProblem] = useState<Problem>(generateProblem)
  const [step, setStep] = useState<Step>('ones')
  const [onesAnswer, setOnesAnswer] = useState<number | null>(null)
  const [tensAnswer, setTensAnswer] = useState<number | null>(null)
  const [onesWrong, setOnesWrong] = useState(false)
  const [tensWrong, setTensWrong] = useState(false)
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [streak, setStreak] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { a, b } = problem
  const sum = a + b
  const a1 = a % 10
  const a10 = Math.floor(a / 10)
  const b1 = b % 10
  const b10 = Math.floor(b / 10)
  const onesSum = a1 + b1
  const carry = onesSum >= 10 ? 1 : 0
  const correctOnes = onesSum % 10
  const tensSum = a10 + b10 + carry
  const correctTens = tensSum % 10

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  function handleDigit(d: number) {
    // Only accept input during ones and tens steps
    if (step === 'ones' && !onesWrong) {
      if (d === correctOnes) {
        setOnesAnswer(d)
        setOnesWrong(false)
        setStep('showCarry')
        timerRef.current = setTimeout(() => {
          setStep('tens')
        }, 1200)
      } else {
        setOnesAnswer(d)
        setOnesWrong(true)
        timerRef.current = setTimeout(() => {
          setOnesAnswer(null)
          setOnesWrong(false)
        }, 800)
      }
    } else if (step === 'tens' && !tensWrong) {
      if (d === correctTens) {
        setTensAnswer(d)
        setTensWrong(false)
        setStep('done')
        setScore(prev => prev + 1)
        setTotal(prev => prev + 1)
        const newStreak = streak + 1
        setStreak(newStreak)
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 2500)
        if (newStreak % 3 === 0) onSuccess()
      } else {
        setTensAnswer(d)
        setTensWrong(true)
        timerRef.current = setTimeout(() => {
          setTensAnswer(null)
          setTensWrong(false)
        }, 800)
      }
    }
  }

  function handleNext() {
    if (timerRef.current) clearTimeout(timerRef.current)
    setProblem(generateProblem())
    setStep('ones')
    setOnesAnswer(null)
    setTensAnswer(null)
    setOnesWrong(false)
    setTensWrong(false)
    setShowHint(false)
  }

  function handleGiveUp() {
    if (timerRef.current) clearTimeout(timerRef.current)
    setOnesAnswer(correctOnes)
    setTensAnswer(correctTens)
    setStep('done')
    setTotal(prev => prev + 1)
    setStreak(0)
  }

  // Keyboard support - use ref to always get latest handleDigit
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(parseInt(e.key, 10))
      } else if (e.key === 'Enter' && step === 'done') {
        handleNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const isDone = step === 'done'
  const showCarryBubble = step === 'showCarry' || step === 'tens' || step === 'done'
  const onesActive = step === 'ones'
  const tensActive = step === 'tens'
  const inputDisabled = step === 'showCarry' || step === 'done' || onesWrong || tensWrong

  let message = ''
  if (isDone) {
    message = `🎉 太棒了！ ${a} + ${b} = ${sum}`
  } else if (onesWrong) {
    message = `不对哦，再想想 ${a1} + ${b1} 个位写几？💪`
  } else if (tensWrong) {
    message = `再算算十位哦～ ${a10} + ${b10}${carry ? ' + 1' : ''} = ? 💪`
  } else if (step === 'ones') {
    message = `先算个位：${a1} + ${b1} = ?  个位写几？`
  } else if (step === 'showCarry') {
    message = `✨ 个位满十，进 1 到十位！`
  } else if (step === 'tens') {
    message = `再算十位：${a10} + ${b10} + 1(进位) = ?  十位写几？`
  }

  return (
    <div className="min-h-screen p-4 relative z-10">
      {showConfetti && <Confetti />}

      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button onClick={onBack} className="p-3 rounded-full shadow-lg hover:scale-110 transition-transform" style={{ background: '#fff' }}>
          <ArrowLeft className="w-6 h-6" style={{ color: '#FF6B6B' }} />
        </button>
        <h1 className="text-2xl md:text-3xl font-black">
          <span className="rainbow-text">练一练</span>
        </h1>
      </div>

      {/* Score bar */}
      <div className="max-w-md mx-auto mb-5">
        <div className="flex justify-between items-center px-6 py-3 rounded-2xl shadow-lg" style={{ background: '#fff' }}>
          <div className="flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            <span className="text-xl font-bold">{score}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base text-foreground/60">正确率</span>
            <span className="text-xl font-bold" style={{ color: '#4ECDC4' }}>
              {total > 0 ? Math.round((score / total) * 100) : 0}%
            </span>
          </div>
          {streak >= 2 && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-1" style={{ color: '#FF9800' }}>
              <span className="text-lg">🔥</span>
              <span className="font-bold">{streak}连对</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Problem card */}
      <div className="max-w-3xl mx-auto">
        <div className={`step-card mb-5 ${isDone ? 'step-card-complete' : 'step-card-active'}`}>

          {/* Step message */}
          <AnimatePresence mode="wait">
            <motion.div
              key={message}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="step-bubble mb-5 text-base md:text-lg"
              style={(onesWrong || tensWrong) ? { borderColor: '#ef5350', background: 'linear-gradient(135deg, #FFEBEE, #FCE4EC)', color: '#c62828' } : undefined}
            >
              {message}
            </motion.div>
          </AnimatePresence>

          {/* Vertical addition */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex flex-col items-end gap-2" style={{ minWidth: 220 }}>

              {/* Carry row */}
              <div className="flex items-center gap-2" style={{ minHeight: 52 }}>
                <div style={{ width: 40 }} />
                <div className="flex gap-2" style={{ minWidth: 160 }}>
                  <div style={{ width: 72 }} className="flex justify-center items-center">
                    {showCarryBubble && carry > 0 && (
                      <motion.div
                        initial={{ scale: 0, y: 20 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                        className="digit-cell-carry animate-pulse-glow"
                      >
                        {carry}
                      </motion.div>
                    )}
                  </div>
                  <div style={{ width: 72 }} />
                </div>
              </div>

              {/* First number */}
              <div className="flex items-center gap-2">
                <div style={{ width: 40 }} />
                <div className="flex gap-2">
                  <div className={`digit-cell digit-cell-tens ${tensActive ? 'digit-cell-highlight' : ''}`}>{a10}</div>
                  <div className={`digit-cell digit-cell-ones ${onesActive ? 'digit-cell-highlight' : ''}`}>{a1}</div>
                </div>
              </div>

              {/* Second number with + */}
              <div className="flex items-center gap-2">
                <div className="vertical-operator">+</div>
                <div className="flex gap-2">
                  <div className={`digit-cell digit-cell-tens ${tensActive ? 'digit-cell-highlight' : ''}`}>{b10}</div>
                  <div className={`digit-cell digit-cell-ones ${onesActive ? 'digit-cell-highlight' : ''}`}>{b1}</div>
                </div>
              </div>

              {/* Line */}
              <div className="vertical-line" style={{ width: '100%' }} />

              {/* Result row */}
              <div className="flex items-center gap-2">
                <div style={{ width: 40 }} />
                <div className="flex gap-2">
                  <ResultCell value={tensAnswer} active={tensActive} wrong={tensWrong} locked={isDone && tensAnswer !== null} />
                  <ResultCell value={onesAnswer} active={onesActive} wrong={onesWrong} locked={(step !== 'ones') && onesAnswer !== null && !onesWrong} />
                </div>
              </div>

              {/* Final celebration */}
              <AnimatePresence>
                {isDone && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full mt-4 px-4 py-3 rounded-2xl text-center font-black text-xl"
                    style={{ background: 'linear-gradient(135deg, #C8E6C9, #A5D6A7)', color: '#1B5E20' }}
                  >
                    ✨ {a} + {b} = {sum} ✨
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Hint */}
          <AnimatePresence>
            {showHint && !isDone && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 px-4 py-3 rounded-2xl text-center"
                style={{ background: '#FFF8E1', border: '2px solid #FFD54F' }}
              >
                <p className="font-bold" style={{ color: '#F57F17' }}>
                  <Lightbulb className="inline w-4 h-4 mr-1" />
                  个位：{a1}+{b1}={onesSum}，写{correctOnes}进{carry}
                  {'　'}十位：{a10}+{b10}+{carry}={tensSum}，写{correctTens}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Number pad */}
          {!isDone && (
            <div className="flex flex-col items-center mb-4">
              <p className="text-sm text-foreground/50 mb-3 font-bold">
                {step === 'showCarry' ? '看看进位...' : '点一个数字就填进去啦：'}
              </p>
              <div className="grid grid-cols-5 gap-2 mb-3">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleDigit(num)}
                    disabled={inputDisabled}
                    className="numpad-btn"
                    style={inputDisabled ? { opacity: 0.4 } : {}}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-center gap-3 flex-wrap">
            {!isDone ? (
              <>
                <button
                  onClick={() => setShowHint(!showHint)}
                  className="px-4 py-2 rounded-xl shadow font-bold flex items-center gap-1.5 hover:scale-105 transition-transform text-sm"
                  style={{ background: '#fff', color: '#666' }}
                >
                  <Lightbulb className="w-4 h-4" />
                  提示
                </button>
                <button
                  onClick={handleGiveUp}
                  className="px-4 py-2 rounded-xl shadow font-bold text-sm hover:scale-105 transition-transform"
                  style={{ background: '#fff', color: '#999' }}
                >
                  看答案
                </button>
              </>
            ) : (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                <button onClick={handleNext} className="btn-secondary flex items-center gap-2 text-lg">
                  下一题 <RotateCcw className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </div>
        </div>

        <div className="text-center mt-3 text-foreground/40 text-xs">
          💻 也可以用键盘输入数字
        </div>
      </div>
    </div>
  )
}

function ResultCell({ value, active, wrong, locked }: {
  value: number | null; active: boolean; wrong: boolean; locked: boolean
}) {
  let className = 'digit-cell '
  let style: React.CSSProperties = {}

  if (locked && !wrong) {
    className += 'digit-cell-result animate-pulse-glow'
  } else if (wrong) {
    style = { background: 'linear-gradient(135deg, #ef5350, #e53935)', color: '#fff' }
  } else if (active) {
    style = { background: 'linear-gradient(135deg, #FFD54F, #FFC107)', color: '#5D4037', border: '3px dashed #FF8F00' }
  } else {
    className += 'digit-cell-empty'
  }

  return (
    <motion.div
      animate={
        wrong ? { x: [0, -6, 6, -6, 6, 0] } :
        active && value === null ? { scale: [1, 1.05, 1] } : {}
      }
      transition={
        wrong ? { duration: 0.4 } :
        active && value === null ? { repeat: Infinity, duration: 0.8 } : {}
      }
      className={className}
      style={style}
    >
      {value !== null ? value : (active ? '_' : '?')}
    </motion.div>
  )
}
