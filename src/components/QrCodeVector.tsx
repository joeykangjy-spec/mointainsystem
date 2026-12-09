interface QrCodeVectorProps {
  value: string
  size?: number
}

// Deterministic high-contrast vector QR-style verification matrix for offline display
export function QrCodeVector({ value, size = 168 }: QrCodeVectorProps) {
  const grid = 21
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }

  const isFinder = (r: number, c: number) => {
    const inBox = (br: number, bc: number) => r >= br && r < br + 7 && c >= bc && c < bc + 7
    return inBox(0, 0) || inBox(0, grid - 7) || inBox(grid - 7, 0)
  }

  const finderCell = (r: number, c: number) => {
    const lr = r < 7 ? r : r - (grid - 7)
    const lc = c < 7 ? c : c - (grid - 7)
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true
    return false
  }

  const cells: { r: number; c: number }[] = []
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      let on = false
      if (isFinder(r, c)) {
        on = finderCell(r, c)
      } else if (r === 6 || c === 6) {
        on = (r + c) % 2 === 0
      } else {
        const bit = Math.abs((hash ^ (r * 73856093) ^ (c * 19349663)) >> ((r + c) % 13)) & 1
        on = bit === 1
      }
      if (on) cells.push({ r, c })
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-1 -1 ${grid + 2} ${grid + 2}`}
      className="rounded border border-[#d4ddd6] bg-white"
      role="img"
      aria-label={`離線查驗條碼 ${value}`}
    >
      <rect x="-1" y="-1" width={grid + 2} height={grid + 2} fill="#ffffff" />
      {cells.map((cell) => (
        <rect key={`${cell.r}-${cell.c}`} x={cell.c} y={cell.r} width="1" height="1" fill="#141a17" />
      ))}
    </svg>
  )
}
