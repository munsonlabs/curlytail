<template>
  <!-- A pegboard: holes in a board, one with a peg in it. -->
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="1.5" y="1.5" width="21" height="21" rx="5.5" fill="currentColor" />
    <g fill="var(--editor-surface)">
      <circle cx="7.5" cy="7.5" r="1.4" />
      <circle cx="12" cy="7.5" r="1.4" />
      <circle cx="16.5" cy="7.5" r="1.4" />
      <circle cx="7.5" cy="12" r="1.4" />
      <circle cx="16.5" cy="12" r="1.4" />
      <circle cx="7.5" cy="16.5" r="1.4" />
      <circle cx="12" cy="16.5" r="1.4" />
      <circle cx="16.5" cy="16.5" r="1.4" />
    </g>
    <circle cx="12" cy="12" r="2.4" fill="var(--editor-primary)" />
  </svg>
</template>
