import expenses from '../assets/examples/expenses.webp'
import supplies from '../assets/examples/supplies.webp'
import courier from '../assets/examples/courier.webp'
import lake from '../assets/examples/lake.webp'
import valley from '../assets/examples/valley.webp'
import peaks from '../assets/examples/peaks.webp'
import landscapePDF from '../assets/examples/lake.pdf?url'
import portraitPDF from '../assets/examples/valley.pdf?url'
import squarePDF from '../assets/examples/peaks.pdf?url'

export const files = [
  { thumb: expenses, name: 'Expenses.pdf', alt: 'Report listing supplies first and delivery second' },
  { thumb: courier, name: 'Courier.jpg', alt: 'Delivery receipt for $34' },
  { thumb: supplies, name: 'Supplies.jpg', alt: 'Supplies receipt for $68' },
]

export const scenes = [
  { label: 'Landscape', name: 'Lake', image: lake, pdf: landscapePDF },
  { label: 'Portrait', name: 'Valley', image: valley, pdf: portraitPDF },
  { label: 'Square', name: 'Peaks', image: peaks, pdf: squarePDF },
]
