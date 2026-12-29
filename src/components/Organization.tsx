const marks = import.meta.glob<string>('../assets/{organizations,issuers}/*.{svg,webp}', {
  eager: true, import: 'default',
})
const byKey = Object.fromEntries(Object.entries(marks).map(([path, src]) => [
  path.split('/').pop()!.split('.')[0], src,
]))

// The visible company name labels each mark. Keep native proportions, even for
// tall symbols such as RISTEK and the wide lettering of VICII.
export default function Organization({ name }: { name: string }) {
  return <img className="organization" data-brand={name} loading="lazy" width="64" height="64" src={byKey[name]} alt="" />
}
