import { QRCodeSVG } from 'qrcode.react'

interface QRCodeComponentProps {
  tournamentId: string
  baseUrl?: string
}

export default function QRCodeComponent({ tournamentId, baseUrl }: QRCodeComponentProps) {
  const url = `${baseUrl || window.location.origin}/tournament/${tournamentId}/public`

  return (
    <div className="flex flex-col items-center justify-center h-full px-12">
      <div className="text-4xl font-title text-neon mb-10 uppercase tracking-wider">
        Acompanhe ao Vivo
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-2xl mb-8">
        <QRCodeSVG value={url} size={280} level="M" />
      </div>

      <div className="text-3xl text-text font-body mb-4">
        Escaneie o QR Code
      </div>

      <div className="text-xl text-muted font-body text-center max-w-lg">
        Acompanhe o torneio pelo seu celular em tempo real
      </div>

      <div className="mt-8 text-lg text-muted/50 font-mono break-all text-center max-w-md">
        {url}
      </div>
    </div>
  )
}
