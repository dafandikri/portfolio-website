// A simple diagram of each role's work. Labels and measures come from the CV.
const work: Record<string, [caption: string, before: string | null, result: string, color: string, icon: string]> = {
  '2026-06': ['Report refresh time', '4 hrs', '≈3 min', '#264bff', 'M9 2h6m-3 3V2m8 3-2 2m2 6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8 0 3-3'],
  '2026-01': ['REST APIs', null, 'Crystal + Marten', '#8642cb', 'M2 4h20v16H2zM6 8l4 4-4 4m7 0h5'],
  '2025-08': ['Storefront', 'Design', 'Shopify', '#077954', 'M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4'],
  '2025-07': ['Training administration', null, '75% faster', '#b93220', 'M10 17H3V4h18v7M7 9h6m-6 4h2m11 2a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-7 3v4l3-2 3 2v-4'],
  '2024-06': ['Independent security test', null, '0 critical findings', '#264bff', 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6'],
  '2023-01': ['Data science', 'Data', 'ML', '#8642cb', 'M3 3v18h18M8 16v-5m5 5V5m5 11V8'],
}

export default function RoleArt({ id, decorative }: { id: string; decorative?: boolean }) {
  const line = work[id]
  if (!line) return null
  const [caption, before, after, color, icon] = line
  return (
    <figure className="role-art" key={id} aria-hidden={decorative} style={{ color }}>
      <figcaption>
        <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path pathLength="1" d={icon} />
        </svg>
        {caption}
      </figcaption>
      <div>
        {before && <>
          <span>{before}<span className="visually-hidden"> to </span></span>
          <svg viewBox="0 0 96 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
            <path pathLength="1" d="M4 29C21 1 45 7 40 24s-24 3-9-5S70 17 90 24M78 9l12 15-17 10" />
          </svg>
        </>}
        <span>{after}
          <svg className="role-art__line" viewBox="0 0 160 10" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path pathLength="1" d="M2 8Q32 1 97 2T158 6Q132 3 41 8"/>
          </svg>
        </span>
      </div>
    </figure>
  )
}
