<template>
  <div class="panel">
    <!-- 当前模式 / 状态 -->
    <div class="status-bar">
      <span class="mode-badge" :class="`mode-${game.mode.value}`">
        {{ modeLabel }}
      </span>
      <span class="status-text">{{ game.displayText.value }}</span>
    </div>

    <!-- 手动模式按钮 -->
    <button
      class="btn btn-outline"
      :disabled="game.isRunning.value"
      @click="switchToManual"
    >
      ✋ 手动编辑
    </button>

    <!-- 求解 / 停止 -->
    <div class="btn-row">
      <button
        class="btn btn-primary"
        :disabled="game.isRunning.value"
        @click="game.startSolving()"
      >
        ▶ 自动求解
      </button>
      <button
        class="btn btn-danger"
        :disabled="!game.isRunning.value"
        @click="game.stopSolving()"
      >
        ⏹ 停止
      </button>
    </div>

    <!-- 速度滑块 -->
    <div class="slider-group">
      <label class="slider-label">
        动画速度: <strong>{{ game.speed.value }}ms</strong>
      </label>
      <input
        type="range"
        class="slider"
        :value="game.speed.value"
        @input="game.speed.value = Number($event.target.value)"
        min="10"
        max="1000"
        step="10"
      />
      <div class="slider-ends">
        <span>快</span>
        <span>慢</span>
      </div>
    </div>

    <!-- 解法导航 -->
    <div class="nav-section">
      <div class="nav-row">
        <button
          class="btn btn-sm"
          :disabled="!game.hasSolutions.value || game.isRunning.value"
          @click="game.prevSolution()"
        >
          ◀ 上一解
        </button>
        <button
          class="btn btn-sm"
          :disabled="!game.hasSolutions.value || game.isRunning.value"
          @click="game.nextSolution()"
        >
          下一解 ▶
        </button>
      </div>

      <!-- 解法缩略图指示器 -->
      <div v-if="game.hasSolutions.value" class="solution-indicator">
        <span
          v-for="(_, i) in game.allSolutions.value"
          :key="i"
          class="dot"
          :class="{ active: i === game.currentIndex.value }"
          @click="jumpTo(i)"
          :title="`解法 ${i + 1}`"
        />
      </div>
    </div>

    <!-- 热力图开关 -->
    <label class="toggle-row">
      <input
        type="checkbox"
        :checked="game.showHeatmap.value"
        @change="game.showHeatmap.value = $event.target.checked"
      />
      <span>显示热力图 (所有解法叠加)</span>
    </label>

    <!-- 统计信息 -->
    <div v-if="game.hasSolutions.value || game.exploredNodes.value > 0" class="stats">
      <div class="stat">
        <span class="stat-label">已探索节点</span>
        <span class="stat-value">{{ game.exploredNodes.value.toLocaleString() }}</span>
      </div>
      <div class="stat">
        <span class="stat-label">找到解法</span>
        <span class="stat-value highlight">{{ game.solutionCount.value }} / 92</span>
      </div>
    </div>

    <!-- 重置 -->
    <button class="btn btn-outline btn-reset" @click="game.reset()">
      ↺ 重置
    </button>
  </div>
</template>

<script setup>
import { inject, computed } from 'vue'

const game = inject('game')

const modeLabel = computed(() => {
  switch (game.mode.value) {
    case 'manual': return '手动模式'
    case 'solving': return '求解中…'
    case 'browse': return '浏览解法'
    default: return ''
  }
})

function switchToManual() {
  game.stopSolving()
  game.mode.value = 'manual'
  game.queens.value = []
}

function jumpTo(index) {
  game.currentIndex.value = index
  game.queens.value = [...game.allSolutions.value[index]]
  game.mode.value = 'browse'
}
</script>

<style scoped>
.panel {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  background: #1a1a2e;
  border: 1px solid #2a2a3e;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
}

/* ---- 桌面端: 固定侧栏宽度 ---- */
@media (min-width: 680px) {
  .panel {
    width: 260px;
    max-width: none;
    gap: 16px;
    padding: 20px;
  }
}

/* ---- 状态栏 ---- */
.status-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid #2a2a3e;
  flex-wrap: wrap;
}

.mode-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  letter-spacing: 0.5px;
}

@media (min-width: 680px) {
  .mode-badge {
    font-size: 12px;
    padding: 3px 10px;
    letter-spacing: 1px;
  }
}

.mode-manual { background: #37474f; color: #b0bec5; }
.mode-solving { background: #1565c0; color: #90caf9; animation: badge-pulse 1s infinite; }
.mode-browse { background: #2e7d32; color: #a5d6a7; }

@keyframes badge-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.status-text {
  font-size: 12px;
  color: #ccc;
  flex: 1;
  min-width: 0;
}
@media (min-width: 680px) {
  .status-text { font-size: 13px; }
}

/* ---- 按钮 ---- */
.btn {
  padding: 9px 12px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  letter-spacing: 0.5px;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
@media (min-width: 680px) {
  .btn {
    padding: 10px 16px;
    font-size: 14px;
  }
}
.btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
  transform: none !important;
}
.btn:not(:disabled):hover {
  transform: translateY(-1px);
}
.btn:not(:disabled):active {
  transform: translateY(0);
}

.btn-row {
  display: flex;
  gap: 8px;
}
.btn-row .btn {
  flex: 1;
}

.btn-primary {
  background: linear-gradient(135deg, #1e88e5, #1565c0);
  color: #fff;
}
.btn-primary:not(:disabled):hover {
  box-shadow: 0 4px 12px rgba(30, 136, 229, 0.4);
}

.btn-danger {
  background: linear-gradient(135deg, #e53935, #c62828);
  color: #fff;
}
.btn-danger:not(:disabled):hover {
  box-shadow: 0 4px 12px rgba(229, 57, 53, 0.4);
}

.btn-outline {
  background: transparent;
  color: #b0b0c0;
  border: 1px solid #3a3a4e;
}
.btn-outline:not(:disabled):hover {
  background: #252540;
  border-color: #5a5a7e;
  color: #e0e0f0;
}

.btn-sm {
  padding: 7px 10px;
  font-size: 12px;
}
@media (min-width: 680px) {
  .btn-sm { padding: 7px 12px; }
}

.btn-reset {
  margin-top: 2px;
}

/* ---- 速度滑块 ---- */
.slider-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.slider-label {
  font-size: 12px;
  color: #aaa;
}
@media (min-width: 680px) {
  .slider-label { font-size: 13px; }
}
.slider-label strong {
  color: #f0c040;
}

.slider {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: #2a2a3e;
  border-radius: 3px;
  outline: none;
  cursor: pointer;
}
.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #f0c040;
  cursor: pointer;
  box-shadow: 0 0 8px rgba(240, 192, 64, 0.4);
}

.slider-ends {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #666;
}

/* ---- 解法导航 ---- */
.nav-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 0;
  border-top: 1px solid #2a2a3e;
  border-bottom: 1px solid #2a2a3e;
}

.nav-row {
  display: flex;
  gap: 8px;
}
.nav-row .btn {
  flex: 1;
}

/* 解法圆点指示器 */
.solution-indicator {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
  max-height: 60px;
  overflow-y: auto;
}
@media (min-width: 680px) {
  .solution-indicator {
    gap: 4px;
    max-height: 80px;
  }
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3a3a4e;
  cursor: pointer;
  transition: all 0.15s;
  flex-shrink: 0;
}
@media (min-width: 680px) {
  .dot { width: 10px; height: 10px; }
}
.dot:hover {
  background: #7a7a9e;
}
.dot.active {
  background: #f0c040;
  box-shadow: 0 0 6px rgba(240, 192, 64, 0.6);
}

/* ---- 热力图开关 ---- */
.toggle-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #bbb;
  cursor: pointer;
}
@media (min-width: 680px) {
  .toggle-row { font-size: 13px; }
}
.toggle-row input[type='checkbox'] {
  accent-color: #7c4dff;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

/* ---- 统计 ---- */
.stats {
  display: flex;
  gap: 10px;
}
@media (min-width: 680px) {
  .stats { gap: 16px; }
}
.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 6px;
  background: #12121f;
  border-radius: 8px;
}
.stat-label {
  font-size: 11px;
  color: #777;
  margin-bottom: 2px;
}
.stat-value {
  font-size: 15px;
  font-weight: 700;
  color: #ccc;
}
.stat-value.highlight {
  color: #f0c040;
}
</style>
