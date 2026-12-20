<template>
  <div class="story-skeleton" aria-hidden="true">
    <span class="story-skeleton-line is-short"></span>
    <span class="story-skeleton-line"></span>
    <span class="story-skeleton-line is-long"></span>
  </div>
</template>

<style scoped>
.story-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 9rem;
  box-sizing: border-box;
  padding: 16px;
  border-radius: 12px;
  background: light-dark(#ffffff, #142030);
}

.story-skeleton-line {
  height: 12px;
  width: 70%;
  border-radius: 6px;
  background: light-dark(#e6e8ec, #22304a);
  animation: story-skeleton-pulse 1.4s ease-in-out infinite;
}

.story-skeleton-line.is-short {
  width: 30%;
}

.story-skeleton-line.is-long {
  width: 90%;
}

@keyframes story-skeleton-pulse {
  50% {
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .story-skeleton-line {
    animation: none;
  }
}
</style>
