<script setup lang="ts">
import { useNewsroom } from './newsroom'

const { signIn } = useNewsroom()
</script>

<template>
  <div class="newsroom">
    <header class="newsroom-header">
      <RouterLink to="/" class="newsroom-name">Example <span class="newsroom-name-part">newsroom</span></RouterLink>
      <nav class="newsroom-nav" aria-label="The newsroom">
        <RouterLink to="/desk" class="newsroom-link">Desk</RouterLink>
        <RouterLink to="/studio/" class="newsroom-link">Studio</RouterLink>
      </nav>
      <div class="newsroom-person">
        <template v-if="signIn.signedIn.value">
          <span class="newsroom-email">{{ signIn.person.value }}</span>
          <button type="button" class="newsroom-button" @click="signIn.signOut()">Sign out</button>
        </template>
        <button v-else type="button" class="newsroom-button" @click="signIn.signIn('/desk')">Sign in</button>
      </div>
    </header>
    <p v-if="signIn.problem.value" class="newsroom-problem" role="alert">{{ signIn.problem.value }}</p>
    <main class="newsroom-main"><RouterView /></main>
  </div>
</template>

<style scoped>
.newsroom {
  --newsroom-header-height: 3.5rem;
}
.newsroom-header {
  display: flex;
  gap: 24px;
  align-items: center;
  height: var(--newsroom-header-height);
  padding: 0 20px;
  box-sizing: border-box;
  background: #122033;
  color: #eef1f5;
}
.newsroom-name {
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}
.newsroom-name-part {
  font-weight: 400;
  opacity: 0.7;
}
.newsroom-nav {
  display: flex;
  gap: 4px;
}
.newsroom-link {
  padding: 6px 10px;
  border-radius: 6px;
  color: inherit;
  text-decoration: none;
  opacity: 0.75;
}
.newsroom-link.router-link-active {
  background: #ffffff1f;
  opacity: 1;
}
.newsroom-person {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-left: auto;
  font-size: 14px;
}
.newsroom-email {
  overflow: hidden;
  max-width: 14rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.8;
}
.newsroom-button {
  padding: 6px 12px;
  border: 1px solid #ffffff40;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.newsroom-problem {
  margin: 0;
  padding: 12px 20px;
  background: light-dark(#fdecea, #3a1b1b);
  font-size: 14px;
}
.newsroom-main {
  height: calc(100dvh - var(--newsroom-header-height));
}
@media (max-width: 560px) {
  .newsroom-email {
    display: none;
  }
}
</style>
