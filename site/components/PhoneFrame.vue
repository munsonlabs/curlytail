<script setup>
/** A phone around what's drawn inside it, as an app's reader would see a widget. `label` sits above it. */
defineProps({ label: { type: String, default: '' } })
</script>

<template>
  <div class="phone-wrap">
    <div v-if="label" class="phone-label">{{ label }}</div>
    <div class="phone">
      <div class="phone-notch" aria-hidden="true" />
      <div class="phone-screen"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.phone-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}
.phone-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}
.phone {
  position: relative;
  width: min(300px, 100%);
  padding: 12px;
  border-radius: 38px;
  background: linear-gradient(160deg, #2a2d36, #14161b);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.08) inset,
    0 30px 60px -25px rgba(0, 0, 0, 0.7);
}
.phone-notch {
  position: absolute;
  top: 18px;
  left: 50%;
  width: 80px;
  height: 20px;
  border-radius: 12px;
  background: #0b0c10;
  transform: translateX(-50%);
  z-index: 1;
}
.phone-screen {
  min-height: 320px;
  padding: 46px 16px 20px;
  border-radius: 28px;
  background: var(--phone-bg);
  color: var(--phone-text);
  font-family: var(--font);
  font-size: 15px;
  line-height: 1.45;
  overflow: hidden;
}
</style>
