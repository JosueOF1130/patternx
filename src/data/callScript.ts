export type Blank = 'name' | 'business' | 'time' | 'askName'
export type Segment = string | { blank: Blank }

export type Step = { id: string; label: string; lines: Segment[] [] }
export type Objection = { id: string; label: string; reply: Segment[] }

const b = (blank: Blank): Segment => ({ blank })

export const steps: Step[] = [
  {
    id: 'opening',
    label: 'Opening',
    lines: [[
      'Hi, this is ', b('name'), ' with PatternX. We help businesses grow, and we\'re offering ',
      b('business'), ' a free website mockup. Are you open to that offer?',
    ]],
  },
  {
    id: 'yes',
    label: 'If they say yes',
    lines: [
      ['Great! We can have it made in a few hours. I\'ll send it over along with our pricing options and other services kinda like a food menu so you can see everything we offer.'],
      ['What\'s the best time you\'re available to go over everything once you\'ve viewed the mockup and the other services we offer?'],
    ],
  },
  {
    id: 'close',
    label: 'Close',
    lines: [[
      'Perfect. You\'ll have it sent in a few hours and I\'ll talk to you on ', b('time'),
      '. Thanks, ', b('askName'),
    ]],
  },
]

export const objections: Objection[] = [
  {
    id: 'not-interested',
    label: 'Not interested',
    reply: ['Totally understand. The mockup is free with no commitment, so there\'s nothing to lose. Can I send it over just so you can take a look?'],
  },
  {
    id: 'has-website',
    label: 'Have a website',
    reply: ['That\'s great. We can do a free redesign mockup so you can compare. Some owners find ideas they like.'],
  },
  {
    id: 'other-services',
    label: 'Other services?',
    reply: ['Website design, online visibility, social medias and getting more customers to find you. The mockup is the free first step so you can see what we do.'],
  },
  {
    id: 'cost',
    label: 'Cost?',
    reply: ['The mockup is completely free. If you like it, we have several price options, and I\'ll send those along so you can pick what fits your budget.'],
  },
]