import { useState, useCallback } from 'react'
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  onBack: () => void
  onSuccess: () => void
}

interface Problem {
  a: number
  b: number
}

// Generate a carry-addition problem (ones digits sum >= 10, total <= 99)
function generateCarryProblem(): Problem {
  let a: number, b: number
  do {
    a = Math.floor(Math.random() * 80) + 10 // 10-89
    b = Math.floor(Math.random() * 80) + 10 // 10-89
  } while (
    a + b > 99 ||
    a + b < 20 ||
    (a % 10) + (b % 10) < 10 // must have carry
  )
  return { a, b }
}

const demoProblems: Problem[] = [
  { a: 48, b: 39 },
  { a: 27, b: 35 },
  { a: 56, b: 18 },
  { a: 34, b: 49 },
  { a: 15, b: 67 },
]

// Steps: 0=show problem, 1=highlight ones, 2=ones sum, 3=carry, 4=highlight tens, 5=tens sum, 6=done
type Step = 0 | 1 | 2 | 3 | 4 | 5 | 6

export default function LearningMode({ onBack, onSuccess }: Props) {
  const [problemIdx, setProblemIdx] = useState(0)
  const [step, setStep] = useState<Step>(0)
  const [isAuto, setIsAuto] = useState(false)

  const problem = demoProblems[problemIdx] ?? generateCarryProblem()
  const { a, b } = problem
  const sum = a + b

  const a1 = a % 10, a10 = Math.floor(a / 10)
  const b1 = b % 10, b10 = Math.floor(b / 10)
  const onesSum = a1 + b1
  const carry = onesSum >= 10 ? 1 : 0
  const resultOnes = onesSum % 10
  const tensSum = a10 + b10 + carry
  const resultTens = tensSum % 10

  const nextStep = useCallback(() => {
    setStep(prev => {
      const next = Math.min(prev + 1, 6) as Step
      if (next === 6) onSuccess()
      return next
    })
  }, [onSuccess])

  const handleAutoPlay = useCallback(() => {
    setIsAuto(true)
    setStep(0)
    let s = 0
    const interval = setInterval(() => {
      s++
      if (s > 6) {
        clearInterval(interval)
        setIsAuto(false)
        onSuccess()
        return
      }
      setStep(s as Step)
    }, 2000)
    return () => clearInterval(interval)
  }, [onSuccess])

  const handleNext = useCallback(() => {
    if (problemIdx < demoProblems.length - 1) {
      setProblemIdx(prev => prev + 1)
    } else {
      setProblemIdx(demoProblems.length) // triggers random
    }
    setStep(0)
    setIsAuto(false)
  }, [problemIdx])

  const handleReset = useCallback(() => {
    setStep(0)
    setIsAuto(false)
  }, [])

  const stepLabels = [
    '这是一道进位加法题，我们用竖式来算！',
    `第一步：先看个位 👉 ${a1} + ${b1} = ?`,
    `个位：${a1} + ${b1} = ${onesSum}${onesSum >= 10 ? '，大于等于10！' : ''}`,
    `${onesSum} 里面的 ${resultOnes} 写在个位，1 进到十位上面去！`,
    `第二步：再看十位 👉 ${a10} + ${b10}${carry ? ' + 1(进位)' : ''} = ?`,
    `十位：${a10} + ${b10}${carry ? ' + 1' : ''} = ${tensSum}，写 ${resultTens}`,
    `算完啦！${a} + ${b} = ${sum} 🎉`,
  ]

  return (
    <div className="min-h-screen p-4 relative z-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={onBack}
          className="p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
          style={{ background: '#fff' }}
        >
          <ArrowLeft className="w-6 h-6" style={{ color: '#FF6B6B' }} />
        </button>
        <h1 className="text-2xl md:text-3xl font-black">
          <span className="rainbow-text">学一学：进位加法</span>
        </h1>
        <div className="ml-auto flex items-center gap-2 px-4 py-2 rounded-full shadow-lg" style={{ background: '#fff' }}>
          <span className="text-2xl">📚</span>
          <span className="text-xl font-bold">
            {Math.min(problemIdx + 1, demoProblems.length)}/{demoProblems.length}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="max-w-2xl mx-auto mb-5">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(step / 6) * 100}%` }} />
        </div>
      </div>

      {/* Main Card */}
      <div className="max-w-3xl mx-auto">
        <div className="step-card step-card-active p-6 md:p-10">
          {/* Step explanation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="step-bubble mb-6 text-lg md:text-xl"
            >
              {stepLabels[step]}
            </motion.div>
          </AnimatePresence>

          {/* Vertical Addition Display */}
          <div className="flex justify-center mb-8">
            <VerticalAdditionDisplay
              a={a}
              b={b}
              step={step}
              carry={carry}
              onesSum={onesSum}
              resultOnes={resultOnes}
              tensSum={tensSum}
              resultTens={resultTens}
            />
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3 flex-wrap">
            {step < 6 && !isAuto && (
              <>
                <button onClick={handleAutoPlay} className="btn-secondary flex items-center gap-2">
                  ▶️ 自动播放
                </button>
                <button onClick={nextStep} className="btn-step flex items-center gap-2">
                  下一步 <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
            {isAuto && step < 6 && (
              <p className="text-lg text-foreground/50 font-bold animate-pulse">自动播放中...</p>
            )}
            {step === 6 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <button
                  onClick={handleReset}
                  className="p-3 rounded-2xl shadow-lg hover:scale-105 transition-transform"
                  style={{ background: '#fff' }}
                  title="再看一遍"
                >
                  <RotateCcw className="w-6 h-6" style={{ color: '#888' }} />
                </button>
                <button onClick={handleNext} className="btn-primary flex items-center gap-2">
                  下一题 <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ========== Vertical Addition Visual ========== */

function VerticalAdditionDisplay({
  a, b, step, carry, onesSum, resultOnes, tensSum, resultTens,
}: {
  a: number; b: number; step: Step
  carry: number; onesSum: number; resultOnes: number; tensSum: number; resultTens: number
}) {
  const a1 = a % 10, a10 = Math.floor(a / 10)
  const b1 = b % 10, b10 = Math.floor(b / 10)

  const onesHighlight = step >= 1 && step <= 3
  const tensHighlight = step >= 4 && step <= 5
  const showCarry = step >= 3
  const showResultOnes = step >= 3
  const showResultTens = step >= 5
  const allDone = step >= 6

  return (
    <div className="inline-flex flex-col items-end gap-2" style={{ minWidth: 220 }}>
      {/* Carry row */}
      <div className="flex items-center gap-2 h-12" style={{ minHeight: 48 }}>
        <div style={{ width: 40 }} />
        <div className="flex gap-2 justify-end" style={{ minWidth: 160 }}>
          {/* tens carry */}
          <div style={{ width: 72 }} className="flex justify-center">
            {showCarry && carry > 0 && (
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
          {/* ones carry placeholder */}
          <div style={{ width: 72 }} />
        </div>
      </div>

      {/* First number row */}
      <div className="flex items-center gap-2">
        <div style={{ width: 40 }} />
        <div className="flex gap-2">
          <DigitBox
            value={a10}
            type="tens"
            highlight={tensHighlight}
            done={allDone}
          />
          <DigitBox
            value={a1}
            type="ones"
            highlight={onesHighlight}
            done={allDone}
          />
        </div>
      </div>

      {/* Second number row with + sign */}
      <div className="flex items-center gap-2">
        <div className="vertical-operator">+</div>
        <div className="flex gap-2">
          <DigitBox
            value={b10}
            type="tens"
            highlight={tensHighlight}
            done={allDone}
          />
          <DigitBox
            value={b1}
            type="ones"
            highlight={onesHighlight}
            done={allDone}
          />
        </div>
      </div>

      {/* Horizontal line */}
      <div className="vertical-line" style={{ width: '100%' }} />

      {/* Result row */}
      <div className="flex items-center gap-2">
        <div style={{ width: 40 }} />
        <div className="flex gap-2">
          <div style={{ width: 72, height: 80 }} className="flex items-center justify-center">
            {showResultTens ? (
              <motion.div
                initial={{ scale: 0, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 250 }}
                className={`digit-cell digit-cell-result ${allDone ? 'animate-pulse-glow' : ''}`}
              >
                {resultTens}
              </motion.div>
            ) : (
              <div className="digit-cell digit-cell-empty">?</div>
            )}
          </div>
          <div style={{ width: 72, height: 80 }} className="flex items-center justify-center">
            {showResultOnes ? (
              <motion.div
                initial={{ scale: 0, rotate: 15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 250 }}
                className={`digit-cell digit-cell-result ${allDone ? 'animate-pulse-glow' : ''}`}
              >
                {resultOnes}
              </motion.div>
            ) : (
              <div className="digit-cell digit-cell-empty">?</div>
            )}
          </div>
        </div>
      </div>

      {/* Ones calculation detail */}
      <AnimatePresence>
        {step >= 2 && step <= 3 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full mt-3 px-4 py-3 rounded-xl text-center font-bold text-lg"
            style={{ background: 'linear-gradient(135deg, #EDE7F6, #F3E5F5)', color: '#6A1B9A' }}
          >
            个位：{a1} + {b1} = {onesSum}
            {onesSum >= 10 && (
              <span style={{ color: '#E65100' }}>
                {' '}→ 写 <span className="text-2xl">{resultOnes}</span>，进 <span className="text-2xl">1</span>
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tens calculation detail */}
      <AnimatePresence>
        {step >= 5 && step <= 5 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full mt-3 px-4 py-3 rounded-xl text-center font-bold text-lg"
            style={{ background: 'linear-gradient(135deg, #E0F2F1, #E0F7FA)', color: '#00695C' }}
          >
            十位：{a10} + {b10}{carry ? ` + ${carry}(进位)` : ''} = {tensSum}
            {' '}→ 写 <span className="text-2xl">{resultTens}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final result */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full mt-4 px-4 py-4 rounded-2xl text-center font-black text-2xl"
            style={{ background: 'linear-gradient(135deg, #C8E6C9, #A5D6A7)', color: '#1B5E20' }}
          >
            ✨ {a} + {b} = {a + b} ✨
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function DigitBox({
  value,
  type,
  highlight,
  done,
}: {
  value: number
  type: 'ones' | 'tens'
  highlight: boolean
  done: boolean
}) {
  const baseClass = type === 'ones' ? 'digit-cell-ones' : 'digit-cell-tens'
  const hlClass = highlight && !done ? 'digit-cell-highlight' : ''

  return (
    <motion.div
      animate={highlight && !done ? { scale: [1, 1.06, 1] } : {}}
      transition={highlight && !done ? { repeat: Infinity, duration: 1.2 } : {}}
      className={`digit-cell ${baseClass} ${hlClass}`}
    >
      {value}
    </motion.div>
  )
}
