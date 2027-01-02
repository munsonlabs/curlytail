<script setup lang="ts">
import { useAdmin } from './admin'

const { signIn } = useAdmin()
</script>

<template>
  <div class="admin">
    <header class="admin-header">
      <RouterLink to="/" class="admin-name">Example <span class="admin-name-part">admin</span></RouterLink>
      <nav class="admin-nav" aria-label="Admin">
        <RouterLink to="/editor" class="admin-link">Editor</RouterLink>
        <RouterLink to="/studio/" class="admin-link">Studio</RouterLink>
      </nav>
      <div class="admin-person">
        <template v-if="signIn.signedIn.value">
          <span class="admin-email">{{ signIn.person.value }}</span>
          <button type="button" class="admin-button" @click="signIn.signOut()">Sign out</button>
        </template>
        <button v-else type="button" class="admin-button" @click="signIn.signIn('/editor')">Sign in</button>
      </div>
    </header>
    <p v-if="signIn.problem.value" class="admin-problem" role="alert">{{ signIn.problem.value }}</p>
    <main class="admin-main"><RouterView /></main>
  </div>
</template>

<style scoped>
.admin {
  --admin-header-height: 3.5rem;
}
.admin-header {
  display: flex;
  gap: 24px;
  align-items: center;
  height: var(--admin-header-height);
  padding: 0 20px;
  box-sizing: border-box;
  background: #122033;
  color: #eef1f5;
}
.admin-name {
  color: inherit;
  font-weight: 700;
  text-decoration: none;
}
.admin-name-part {
  font-weight: 400;
  opacity: 0.7;
}
.admin-nav {
  display: flex;
  gap: 4px;
}
.admin-link {
  padding: 6px 10px;
  border-radius: 6px;
  color: inherit;
  text-decoration: none;
  opacity: 0.75;
}
.admin-link.router-link-active {
  background: #ffffff1f;
  opacity: 1;
}
.admin-person {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-left: auto;
  font-size: 14px;
}
.admin-email {
  overflow: hidden;
  max-width: 14rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  opacity: 0.8;
}
.admin-button {
  padding: 6px 12px;
  border: 1px solid #ffffff40;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.admin-problem {
  margin: 0;
  padding: 12px 20px;
  background: light-dark(#fdecea, #3a1b1b);
  font-size: 14px;
}
.admin-main {
  height: calc(100dvh - var(--admin-header-height));
}
@media (max-width: 560px) {
  .admin-email {
    display: none;
  }
}
</style>
