<script setup lang="ts">
import { useNewsroom } from '../newsroom'

const { signIn } = useNewsroom()
</script>

<template>
  <div class="home">
    <h1 class="home-title">The newsroom</h1>
    <p class="home-lead">Where the app’s editors change what its readers see, signed in as themselves.</p>
    <div class="home-places">
      <RouterLink to="/desk" class="home-place">
        <strong class="home-place-name">The desk</strong>
        <span class="home-place-what">Today’s pull quote, edited in a panel and saved when you say.</span>
      </RouterLink>
      <RouterLink to="/studio/" class="home-place">
        <strong class="home-place-name">The studio</strong>
        <span class="home-place-what">Every widget, layout and release of the app’s libraries.</span>
      </RouterLink>
    </div>
    <p v-if="!signIn.signedIn.value" class="home-note">Either asks you to sign in first.</p>
  </div>
</template>

<style scoped>
.home {
  max-width: 44rem;
  margin: 0 auto;
  padding: 48px 20px;
}
.home-title {
  margin: 0 0 8px;
  font-size: 32px;
}
.home-lead {
  margin: 0 0 32px;
  opacity: 0.75;
}
.home-places {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 16px;
}
.home-place {
  display: grid;
  gap: 6px;
  padding: 20px;
  border-radius: 12px;
  background: light-dark(#ffffff, #16233a);
  box-shadow: 0 1px 3px #0000001f;
  color: inherit;
  text-decoration: none;
}
.home-place:hover {
  box-shadow: 0 2px 8px #00000029;
}
.home-place-name {
  font-size: 18px;
}
.home-place-what {
  font-size: 14px;
  opacity: 0.75;
}
.home-note {
  margin-top: 24px;
  font-size: 14px;
  opacity: 0.6;
}
</style>
