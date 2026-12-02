// Post types. The label shows on each post in the log.
export const KINDS = {
  work: { label: 'Experience' },
  compete: { label: 'Competition' },
  build: { label: 'Build' },
  learn: { label: 'Learning' },
  teach: { label: 'Teaching' },
  organise: { label: 'Community' },
  life: { label: 'Life' },
} as const;
export type Kind = keyof typeof KINDS;
