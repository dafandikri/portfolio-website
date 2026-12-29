// Letter outlines on a seven-unit grid. The two rows share a dark keyline
// and a second, lower color like a sign painted on the side of the gym.
const letters: Record<string, string> = {
  J: 'M2 0h4v6H5v1H1V6H0V4h2v1h2V2H2Z',
  A: 'M1 0h4v1h1v6H4V5H2v2H0V1h1Zm1 1.6v1.7h2V1.6Z',
  K: 'M0 0h2v2h1V1h1V0h2v2H5v1H4v1h1v1h1v2H4V6H3V5H2v2H0Z',
  R: 'M0 0h5v1h1v3H5v1h1v2H4V6H3V5H2v2H0Zm2 1.6v1.7h2V1.6Z',
  T: 'M0 0h6v2H4v5H2V2H0Z',
  C: 'M1 0h4v1h1v1H2v3h4v1H5v1H1V6H0V1h1Z',
  L: 'M0 0h2v5h4v2H0Z',
  I: 'M0 0h6v2H4v3h2v2H0V5h2V2H0Z',
  M: 'M0 0h2v1h1v1h1V1h1V0h2v7H5V3H4v2H3V3H2v4H0Z',
  B: 'M0 0h5v1h1v2H5v1h1v2H5v1H0Zm2 1.25v1.5h2V1.25Zm0 3v1.5h2V4.25Z',
}
function Word({ word, color }: { word: string; color: string }) {
  let x = 0
  const glyphs = [...word].map((letter, i) => {
    const glyph = <path key={i} d={letters[letter]} transform={`translate(${x} 0)`} />
    x += letter === 'M' ? 8 : 7
    return glyph
  })
  return <>
    <g fill="#142449" stroke="#142449" strokeWidth="2.2" transform="translate(0 1.3)">{glyphs}</g>
    <g fill="#142449" stroke="#142449" strokeWidth="2.2">{glyphs}</g>
    <g fill="#ed5640" transform="translate(0 .7)">{glyphs}</g>
    <g fill={color}>{glyphs}</g>
  </>
}

export default function ArcadeMark() {
  return (
    <svg viewBox="0 0 56 25" fillRule="evenodd" className="arcade-mark" aria-hidden="true">
      <g transform="translate(29 2) rotate(-4) skewX(-6) translate(-24 0)">
        <Word word="JAKARTA" color="#fff8d9" />
      </g>
      <g transform="translate(7 11) rotate(-4) skewX(-6) scale(1.21 1.34)">
        <Word word="CLIMB" color="#ffdd38" />
      </g>
      <path fill="#fff8d9" d="M3 12h1v2h2v1H4v2H3v-2H1v-1h2zm49-3h1v2h2v1h-2v2h-1v-2h-2v-1h2Z" />
    </svg>
  )
}
