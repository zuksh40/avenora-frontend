/* One stroke icon per agent, drawn on a 24×24 grid.
   The same path data is used by the canvas and by the React components. */
export const AGENT_ICONS = {
  // routing: one node fanning out to three
  conductor: 'M12 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5M12 9.5V5M10 13.6L6 17M14 13.6L18 17M12 2.5v2.5M5.2 16.5L3.5 19M18.8 16.5l1.7 2.5',
  // megaphone
  marketing: 'M3 10v4a1 1 0 0 0 1 1h3l8 4.5v-15L7 9H4a1 1 0 0 0-1 1zM18.5 9a4.5 4.5 0 0 1 0 6M8 15l1.5 5h2.5l-1-4',
  // rising trend
  sales: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  // building
  inventory: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M2.5 21h19M8 8h3M8 12h3M8 16h3',
  // calendar with a tick
  ops: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 3v4M16 3v4M4 10h16M8.5 15l2.5 2.5 4.5-4.5',
  // dollar
  finance: 'M12 2.5v19M16.5 6.5C15.5 5.3 14 5 12 5C9.5 5 7.5 6.2 7.5 8.5S9.5 11.5 12 12s4.5 1.200 4.500 3.500S14.500 19 12 19c-2 0-3.700-.500-4.700-1.800',
  // headset
  cx: 'M4 15v-3a8 8 0 0 1 16 0v3M4 14h2.5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2zM20 14h-2.500a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h.500a2 2 0 0 0 2-2zM18 19c0 1.500-2 2.500-5 2.500',
  // sparkles
  headai: 'M10 4l1.800 5.200L17 11l-5.200 1.800L10 18l-1.800-5.200L3 11l5.200-1.800zM18 3v4M16 5h4M18.500 16v4M16.500 18h4',
  // shield with a tick
  guardian: 'M12 3l7.500 3v5.500c0 4.500-3.100 8-7.500 9.500c-4.400-1.500-7.500-5-7.500-9.500V6zM8.800 12l2.300 2.300 4.100-4.300',
}
