// A simple diagram of each role's work. Labels and measures come from the CV.
const work: Record<string, [string, string, string, string, string]> = {
  '2026-06': ['Report refresh time', '4 hrs', '3 min', '#264bff', 'M9 2h6m-3 3V2m8 3-2 2m2 6a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8 0 3-3'],
  '2026-01': ['REST APIs', 'Crystal', 'Marten', '#8642cb', 'M2 4h20v16H2zM6 8l4 4-4 4m7 0h5'],
  '2025-08': ['Storefront', 'Design', 'Shopify', '#077954', 'M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4'],
  '2025-07': ['Training certificates', 'Forms', 'PDF', '#b93220', 'M10 17H3V4h18v7M7 9h6m-6 4h2m11 2a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-7 3v4l3-2 3 2v-4'],
  '2024-06': ['Website', 'Design', 'CMS', '#264bff', 'M2 4h20v16H2zM2 9h20M9 9v11M5 6.5h.5'],
  '2023-01': ['Data science', 'Data', 'ML', '#8642cb', 'M3 3v18h18M8 16v-5m5 5V5m5 11V8'],
}

export default function RoleArt({ id }: { id: string }) {
  const line = work[id]
  if (!line) return null
  const [caption, before, after, color, icon] = line
  return (
    <figure className="role-art" key={id} style={{ color }}>
      <figcaption>
        <svg viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path pathLength="1" d={icon} />
        </svg>
        {caption}
      </figcaption>
      <div>
        <span>{before}</span>
        <svg viewBox="0 0 96 48" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
          <path pathLength="1" d="M4 29C21 1 45 7 40 24s-24 3-9-5S70 17 90 24M78 9l12 15-17 10" />
        </svg>
        <span>{after}</span>
      </div>
    </figure>
  )
}
