<template>
  <div class="queen-wrapper" :class="{ conflict, trying }">
    <span class="queen-icon">♛</span>
  </div>
</template>

<script setup>
defineProps({
  /** 该皇后是否处于冲突状态 */
  conflict: { type: Boolean, default: false },
  /** 是否为回溯正在尝试的格子 */
  trying: { type: Boolean, default: false },
})
</script>

<style scoped>
.queen-wrapper {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
  transition: transform 0.15s ease;
  pointer-events: none;
}

/* 图标大小跟随格子 — 占格子 60%~65% */
.queen-icon {
  --icon-size: clamp(24px, calc(var(--cell-size, 60px) * 0.62), 38px);
  font-size: var(--icon-size);
  line-height: 1;
  user-select: none;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.4));
  color: #2d2d2d;
  transition: color 0.2s, transform 0.15s;
}

.conflict .queen-icon {
  color: #e53935;
  filter: drop-shadow(0 0 6px rgba(229, 57, 53, 0.6));
  animation: shake 0.4s ease-in-out;
}

.trying .queen-icon {
  color: #ff9800;
  filter: drop-shadow(0 0 6px rgba(255, 152, 0, 0.5));
  animation: pulse 0.3s ease-in-out infinite alternate;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-3px); }
  75% { transform: translateX(3px); }
}

@keyframes pulse {
  from { transform: scale(1); }
  to { transform: scale(1.15); }
}
</style>
