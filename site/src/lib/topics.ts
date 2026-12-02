// Topic pages. Each post can have several. Each topic gets its own page at /topics/<key>/.
// To add a new topic, add a line here and it appears everywhere, including your posting page.
export const TOPICS = {
  'ai-ml': { label: 'AI & ML', blurb: 'Machine learning, language models and AI projects.' },
  robotics: { label: 'Robotics', blurb: 'Robots, rovers and autonomous systems.' },
  embedded: { label: 'Embedded & IoT', blurb: 'Microcontrollers, sensors and connected devices.' },
  industry: { label: 'Industry', blurb: 'Industrial automation, internships and engineering in the real world.' },
  community: { label: 'Community', blurb: 'Workshops, events and building tech communities.' },
  fun: { label: 'For fun', blurb: 'Things I build because I want to, not because anyone asked.' },
} as const;
export type Topic = keyof typeof TOPICS;
export const topicKeys = Object.keys(TOPICS) as Topic[];
