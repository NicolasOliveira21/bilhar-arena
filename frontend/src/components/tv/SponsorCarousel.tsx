import { useState, useEffect } from 'react'

interface SponsorCarouselProps {
  sponsors: Array<{
    id?: string
    name?: string
    logo?: string
    website?: string
  }> | null
  interval?: number // ms to show each sponsor
}

export default function SponsorCarousel({ sponsors, interval = 5000 }: SponsorCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (!sponsors || sponsors.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % sponsors.length)
    }, interval)
    return () => clearInterval(timer)
  }, [sponsors, interval])

  if (!sponsors || sponsors.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="text-5xl font-title text-muted mb-4">Patrocinadores</div>
          <div className="text-2xl text-muted">Nenhum patrocinador cadastrado</div>
        </div>
      </div>
    )
  }

  const sponsor = sponsors[currentIndex]

  return (
    <div className="flex flex-col items-center justify-center h-full px-12">
      <div className="text-4xl font-title text-neon2 mb-10 uppercase tracking-wider">
        Patrocinadores
      </div>

      <div className="flex-1 flex items-center justify-center w-full">
        {sponsor.logo ? (
          <div className="flex flex-col items-center gap-8">
            <img
              src={sponsor.logo}
              alt={sponsor.name}
              className="max-h-[300px] max-w-[500px] object-contain brightness-150"
            />
            <div className="text-5xl font-title font-bold text-text">{sponsor.name}</div>
          </div>
        ) : (
          <div className="text-7xl font-title font-bold text-text">{sponsor.name}</div>
        )}
      </div>

      {/* Sponsor indicators */}
      {sponsors.length > 1 && (
        <div className="flex gap-3 mt-8">
          {sponsors.map((_, index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-full transition-all duration-500 ${
                index === currentIndex ? 'bg-neon w-8' : 'bg-border'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
