const paths = {
  home: 'M3 11 12 3l9 8M5 10v11h14V10',
  out: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',
  staff: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 7M18 15a6 6 0 0 1 4 6',
  courses: 'M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2ZM12 7v14',
  schedule: 'M4 5h16v16H4ZM4 10h16M8 3v4M16 3v4',
  logs: 'M6 3h9l4 4v14H6ZM9 12h7M9 16h7',
}

export default function FeatureIcon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
}
