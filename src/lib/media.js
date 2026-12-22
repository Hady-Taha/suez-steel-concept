/**
 * Media queries shared by the pinned, full-screen sections.
 *
 * STAGE is a screen wide AND tall enough to pin a full-screen scene. It must
 * match the "stage:" Tailwind variant declared at the top of src/style.css —
 * if the two disagree, the layout and the scroll animation fall out of step
 * (the sideways track is laid out but never moves).
 */
export const STAGE = '(min-width: 1024px) and (min-height: 480px)'
export const NOT_STAGE = '(max-width: 1023px), (max-height: 479px)'
