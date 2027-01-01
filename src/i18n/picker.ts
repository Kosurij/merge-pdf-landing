import { imageLabels, isConverter, type Mode } from '../merge/files.ts'
import type { Locale } from './locale'
import { fill } from './pickerText.ts'
import en from './en/picker.json' with { type: 'json' }
import es from './es/picker.json' with { type: 'json' }
import ko from './ko/picker.json' with { type: 'json' }
import ja from './ja/picker.json' with { type: 'json' }
import de from './de/picker.json' with { type: 'json' }
import ptBR from './pt-br/picker.json' with { type: 'json' }
import it from './it/picker.json' with { type: 'json' }
import fr from './fr/picker.json' with { type: 'json' }

export const pickerStrings = { en, es, ko, ja, de, 'pt-br': ptBR, it, fr } satisfies Record<Locale, typeof en>

export function pickerCopy(locale: Locale, mode: Mode) {
  const text = pickerStrings[locale]
  if (!isConverter(mode)) {
    const input = mode === 'merge' || mode === 'combine' ? mode : 'onePDF'
    return { ...text[mode], ...text.inputs[input] }
  }
  const format = imageLabels[mode]
  const { button, hint, label, explanation, back, limit, offer } = text.convert
  return {
    button: fill(button, { format }),
    hint: fill(hint, { format }),
    label: fill(label, { format }),
    explanation: fill(explanation, { format }),
    back: fill(back, { format }),
    prompt: text.converterPrompts[mode],
    limit, offer,
  }
}

// Only this page's translated client messages go into the HTML. The shared
// script imports the type and the formatter, never the dictionaries.
export function pickerMessages(locale: Locale, mode: Mode) {
  const text = pickerStrings[locale]
  const { errors, converterError, ...common } = text.client
  const format = text.formats[mode]
  return {
    ...common,
    errors: {
      ...errors,
      format,
      count: format,
      image: isConverter(mode) ? fill(converterError, { format }) : errors.image,
    },
    inputs: mode === 'merge' || mode === 'combine' ? text.inputs : undefined,
    invalidInterval: mode === 'split' ? text.invalidInterval : undefined,
    selection: mode === 'extract' ? text.selection : undefined,
  }
}

export type PickerMessages = ReturnType<typeof pickerMessages>
