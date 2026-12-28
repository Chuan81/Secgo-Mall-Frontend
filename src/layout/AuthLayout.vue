<template>
  <main class="auth-page">
    <div class="auth-panel">
      <aside class="showcase">
        <div class="brand"><img src="/favicon.svg" alt="" width="40" height="40" /> Secgo-Mall</div>
        <div class="pitch">
          <p>限时秒杀，<strong>快人一步</strong></p>
          <span>发现好物，随时掌握抢购时机</span>
        </div>
        <img class="illustration" src="/flash-bag.svg" alt="" />
      </aside>
      <section class="auth-content">
        <div class="auth-form">
          <h1>{{ title }}</h1>
          <p class="subtitle">{{ subtitle }}</p>
          <slot />
          <div class="auth-footer"><slot name="footer" /></div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
defineProps({ title: String, subtitle: String })
</script>

<style scoped>
.auth-page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  min-height: 100svh;
  padding: 36px;
  background: radial-gradient(ellipse at 5% 0, #e7e9ff, transparent 48%),
              radial-gradient(ellipse at 95% 100%, #e9e8ff, transparent 48%), #f6f7fc;
}
.auth-panel {
  width: min(100%, 1040px);
  min-height: 610px;
  display: grid;
  grid-template-columns: 49% 1fr;
  overflow: hidden;
  background: white;
  border-radius: 26px;
  box-shadow: 0 24px 80px #30316d18, 0 4px 16px #30316d08;
}
.showcase {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 42px 0 12px;
  color: white;
  background: radial-gradient(ellipse at 68% 68%, #928bff 0, transparent 59%),
              linear-gradient(142deg, #4438cf, #5846f1 48%, #6554ef);
}
.showcase::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(#ffffff36 1px, transparent 1.2px) 0 0 / 18px 18px;
  mask-image: linear-gradient(135deg, transparent 35%, black 55%, transparent);
}
.brand, .pitch { margin-left: 10%; }
.brand { display: flex; align-items: center; gap: 10px; font: 700 24px/1.2 Arial, sans-serif; letter-spacing: -.8px; }
.brand img { border-radius: 12px; }
.pitch { margin-top: 48px; }
.pitch p { font-size: clamp(26px, 3vw, 36px); font-weight: 700; letter-spacing: .02em; }
.pitch strong { color: #ffed79; }
.pitch span { display: block; margin-top: 12px; color: #e1e1ff; font-size: 16px; letter-spacing: .04em; }
.illustration { width: 100%; margin: auto; }
.auth-content { padding: 46px 10%; display: grid; place-items: center; }
.auth-form { width: min(100%, 366px); }
h1 { font-size: 32px; letter-spacing: .02em; line-height: 1.35; }
.subtitle { color: var(--muted); margin: 10px 0 32px; font-size: 15px; }
.auth-form :deep(.el-form-item) { margin-bottom: 23px; }
.auth-form :deep(.el-form-item__label) { line-height: 22px; color: #282a44; font-size: 14px; font-weight: 600; }
.auth-form :deep(.el-input__wrapper) { min-height: 48px; border-radius: 10px; }
.auth-form :deep(.el-input__prefix) { font-size: 18px; color: #81879f; }
.auth-form :deep(.el-input__inner) { font-size: 15px; }
.auth-form :deep(.auth-btn) {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  margin-top: 6px;
  font-size: 16px;
  font-weight: 600;
  box-shadow: 0 6px 16px #5146e52b;
}
.auth-footer { text-align: center; color: var(--muted); margin-top: 26px; font-size: 14px; }
.auth-footer :deep(a) { color: var(--el-color-primary); font-weight: 600; margin-left: 4px; text-decoration: none; }
.auth-footer :deep(a:hover) { text-decoration: underline; }
@media (max-width: 800px) {
  .auth-page { padding: 20px; }
  .auth-panel { display: block; width: min(100%, 460px); min-height: 0; border-radius: 20px; }
  .showcase { padding: 0 7%; height: 106px; justify-content: center; }
  .brand { margin: 0; font-size: 21px; gap: 6px; }
  .brand img { width: 34px; height: 34px; }
  .pitch { display: none; }
  .illustration { position: absolute; width: 42%; max-width: 155px; right: 0; }
  .auth-content { padding: 30px 8%; }
  h1 { font-size: 26px; }
  .subtitle { margin: 6px 0 22px; font-size: 14px; }
  .auth-footer { margin-top: 22px; }
}
@media (max-width: 360px) {
  .auth-page { padding: 12px; }
  .showcase { height: 80px; }
  .auth-content { padding: 24px 6%; }
}
</style>
