import { createLucideIcon } from 'lucide-react'

// Drawn on the same 24px grid and stroke as the other card icons.

/** Dam wall with a power bolt above flowing water. */
export const HydropowerIcon = createLucideIcon({
  name: 'hydropower',
  size: 24,
  node: [
    ['path', { d: 'M2 3h20', key: 'crest' }],
    ['path', { d: 'M4 3l2 12', key: 'left' }],
    ['path', { d: 'M20 3l-2 12', key: 'right' }],
    ['path', { d: 'M13 6l-3 4h4l-3 4', key: 'bolt' }],
    ['path', { d: 'M2 19c1.7 0 1.7 2 3.3 2S7 19 8.7 19s1.6 2 3.3 2 1.7-2 3.3-2 1.7 2 3.4 2S20.3 19 22 19', key: 'water' }],
  ],
})

/** Tunnel portal with a road through it. */
export const TunnelIcon = createLucideIcon({
  name: 'tunnel',
  size: 24,
  node: [
    ['path', { d: 'M2 21V12a10 10 0 0 1 20 0v9', key: 'portal' }],
    ['path', { d: 'M6 21v-9a6 6 0 0 1 12 0v9', key: 'opening' }],
    ['path', { d: 'M2 21h4', key: 'left' }],
    ['path', { d: 'M18 21h4', key: 'right' }],
    ['path', { d: 'M12 11v1', key: 'far' }],
    ['path', { d: 'M12 15v2', key: 'middle' }],
    ['path', { d: 'M12 20v1', key: 'near' }],
  ],
})
