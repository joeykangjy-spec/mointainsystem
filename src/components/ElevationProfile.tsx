import type { ElevationPoint } from '../types'

interface ElevationProfileProps {
  points: ElevationPoint[]
  compact?: boolean
}

export function ElevationProfile({ points, compact = false }: ElevationProfileProps) {
  if (points.length < 2) return null

  const width = 420
  const height = compact ? 68 : 124
  const padX = compact ? 10 : 30
  const padTop = compact ? 10 : 30
  const padBottom = compact ? 10 : 26

  const maxDist = Math.max(...points.map((p) => p.distanceKm), 1)
  const minElev = Math.min(...points.map((p) => p.elevationM)) - 180
  const maxElev = Math.max(...points.map((p) => p.elevationM)) + 160
  const elevRange = Math.max(maxElev - minElev, 1)

  const coords = points.map((p) => {
    const x = padX + (p.distanceKm / maxDist) * (width - padX * 2)
    const y = padTop + (1 - (p.elevationM - minElev) / elevRange) * (height - padTop - padBottom)
    return { ...p, x, y }
  })

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padBottom).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padBottom).toFixed(1)} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full overflow-visible"
      role="img"
      aria-label="路線海拔高度剖面圖"
    >
      {/* Contour reference gridlines */}
      <line
        x1={padX}
        y1={padTop}
        x2={width - padX}
        y2={padTop}
        stroke="#d4ddd6"
        strokeDasharray="3 3"
        strokeWidth="1"
      />
      <line
        x1={padX}
        y1={height - padBottom}
        x2={width - padX}
        y2={height - padBottom}
        stroke="#c5d1c8"
        strokeWidth="1"
      />

      {/* Elevation silhouette fill */}
      <path d={areaPath} fill="#164235" fillOpacity="0.09" />
      <path d={linePath} fill="none" stroke="#164235" strokeWidth={compact ? '2' : '2.25'} strokeLinejoin="round" />

      {/* Key waypoint markers */}
      {coords.map((c, idx) => {
        const showDot = c.isPeak || c.isCamp || idx === 0 || idx === coords.length - 1
        if (!showDot) return null
        return (
          <g key={`${c.label}-${idx}`}>
            <circle
              cx={c.x}
              cy={c.y}
              r={c.isPeak ? 4 : 3}
              fill={c.isPeak ? '#b44b0c' : c.isCamp ? '#164235' : '#ffffff'}
              stroke={c.isPeak ? '#ffffff' : '#164235'}
              strokeWidth="1.5"
            />
            {!compact && (c.isPeak || c.isCamp) && (
              <text
                x={c.x}
                y={c.y - 12}
                textAnchor="middle"
                fill={c.isPeak ? '#9a3c09' : '#141a17'}
                stroke="#f6f7f4"
                strokeWidth="3.5"
                paintOrder="stroke"
                fontSize="10.5"
                fontWeight="600"
              >
                {c.label} {c.elevationM.toLocaleString()}m
              </text>
            )}
            {!compact && (idx === 0 || idx === coords.length - 1) && (
              <text
                x={idx === 0 ? c.x + 2 : c.x - 2}
                y={height - 8}
                textAnchor={idx === 0 ? 'start' : 'end'}
                fill="#56665d"
                fontSize="10"
              >
                {c.label} ({c.distanceKm}km)
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
