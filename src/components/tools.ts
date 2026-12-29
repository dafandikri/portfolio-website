// Vector originals for the interactive collection and the smaller project credits.
const logos = import.meta.glob<string>('../assets/tools/*.svg', { eager: true, import: 'default' })

export function toolLogo(key: string) {
  return logos[`../assets/tools/${key}.svg`]
}
