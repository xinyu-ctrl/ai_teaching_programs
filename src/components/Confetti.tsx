import { useEffect, useState } from 'react'

const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#74B9FF', '#A29BFE', '#FF8E72', '#44E5DB']

export default function Confetti() {
  const [particles, setParticles] = useState<Array<{
    id: number
    x: number
    color: string
    size: number
    delay: number
    rotation: number
  }>>([])

  useEffect(() => {
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 10 + 5,
      delay: Math.random() * 0.5,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute"
          style={{
            left: `${particle.x}%`,
            top: '-20px',
            width: particle.size,
            height: particle.size,
            backgroundColor: particle.color,
            borderRadius: particle.id % 2 === 0 ? '50%' : '2px',
            transform: `rotate(${particle.rotation}deg)`,
            animation: `confetti-fall ${2 + Math.random()}s ease-out ${particle.delay}s forwards`,
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
