export function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key])
}

type Quantity = { one: string; other: string }

export function pickerFormatter(locale: string) {
  // Page numbers are identifiers. Group only totals, keeping the original English rendering.
  const index = new Intl.NumberFormat(locale, { useGrouping: false }).format
  const number = locale === 'en' ? index : new Intl.NumberFormat(locale).format
  const rules = new Intl.PluralRules(locale)
  const plural = (forms: Quantity, n: number) => rules.select(n) === 'one' ? forms.one : forms.other
  const count = (forms: Quantity, n: number) => fill(plural(forms, n), { n: number(n) })
  return { index, number, plural, count }
}
