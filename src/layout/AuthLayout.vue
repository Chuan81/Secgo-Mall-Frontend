<template>
  <main class="auth-page">
    <aside class="landscape">
      <div class="wordmark"><img src="/favicon.svg" alt="" width="44" />Secgo-Mall</div>
      <div class="pitch">
        <p>好物，恰逢其时。</p>
        <span>浏览新上架的商品，参与限时秒杀。</span>
      </div>
    </aside>
    <section class="auth-content">
      <div class="auth-form">
        <h1>{{ title }}</h1>
        <p class="subtitle">{{ subtitle }}</p>
        <slot />
        <div class="auth-footer"><slot name="footer" /></div>
      </div>
    </section>
  </main>
</template>

<script setup>
defineProps({ title: String, subtitle: String })
</script>

<style scoped>
.auth-page { display: grid; grid-template-columns: 56% 1fr; min-height: 100svh; }
.landscape {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 5vh 4vw 10vh;
  background-position: 66% center;
  gap: 32px;
}
.pitch p { font: 500 5.6vw/1.3 var(--display); letter-spacing: -.04em; }
.pitch span { display: block; margin-top: 20px; font-size: 17px; letter-spacing: .08em; }
.auth-content { display: grid; place-items: center; padding: 52px 5vw; }
.auth-form { width: min(100%, 380px); }
h1 { font: 600 clamp(34px, 3.5vw, 52px)/1.3 var(--display); }
.subtitle { color: var(--muted); margin: 12px 0 38px; font-size: 15px; }
.auth-form :deep(.el-input__wrapper) {
  min-height: 50px;
  padding: 0 18px;
  background: var(--paper);
  border-radius: 10px;
}
.auth-form :deep(.auth-btn) {
  width: 100%;
  margin-top: 10px;
  font-weight: 600;
  height: 52px;
  font-size: 16px;
  color: var(--ink);
  background: var(--sun);
  border: none;
}
.auth-form :deep(.auth-btn:hover) { background: #ffa65b; }
.auth-footer { text-align: center; color: var(--muted); font-size: 14px; margin-top: 28px; }
.auth-footer :deep(a) { color: var(--ink); text-underline-offset: 5px; margin-left: 5px; }
@media (max-width: 800px) {
  .auth-page { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; }
  .landscape { min-height: clamp(156px, 26svh, 260px); padding: 20px 7vw; background-position: center 45%; }
  .wordmark { font-size: 22px; }
  .pitch p { font-size: clamp(28px, 7vw, 42px); }
  .pitch span { display: none; }
  .auth-content { padding: 34px 7vw; }
  .subtitle { margin-bottom: 26px; }
}
</style>
