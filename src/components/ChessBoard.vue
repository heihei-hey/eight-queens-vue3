<template>
  <div class="board-container">
    <!-- 列标签 A-H -->
    <div class="col-labels">
      <span v-for="c in 8" :key="c" class="label">{{ files[c - 1] }}</span>
    </div>

    <div class="board-row-wrapper">
      <!-- 行标签 8-1 -->
      <div class="row-labels">
        <span v-for="r in 8" :key="r" class="label">{{ 9 - r }}</span>
      </div>

      <!-- 8×8 棋盘 -->
      <div
        class="board"
        :class="{ readonly: game.mode.value !== 'manual' }"
      >
        <div
          v-for="idx in 64"
          :key="idx"
          class="cell"
          :class="cellClasses(idx)"
          @click="game.toggleCell(row(idx), col(idx))"
        >
          <!-- 热力图背景层 -->
          <div
            v-if="heatVal(row(idx), col(idx)) > 0"
            class="heat-layer"
            :style="{ opacity: heatVal(row(idx), col(idx)) }"
          />

          <!-- 当前尝试的格子指示器 (无皇后时) -->
          <div
            v-if="isTrying(row(idx), col(idx)) && !hasQueen(row(idx), col(idx))"
            class="try-marker"
          />

          <!-- 皇后 -->
          <Queen
            v-if="hasQueen(row(idx), col(idx))"
            :conflict="isConflict(row(idx), col(idx))"
            :trying="isTrying(row(idx), col(idx))"
          />
        </div>
      </div>
    </div>

    <!-- 移动端提示 -->
    <div v-if="game.mode.value === 'manual'" class="hint">
      点击棋盘放置或移除皇后 &middot; 实时冲突检测
    </div>
  </div>
</template>

<script setup>
import { inject } from 'vue'
import Queen from './Queen.vue'

const game = inject('game')

const files = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

function row(idx) {
  return Math.floor((idx - 1) / 8)
}

function col(idx) {
  return (idx - 1) % 8
}

function hasQueen(r, c) {
  return game.queens.value.some((q) => q.row === r && q.col === c)
}

function isConflict(r, c) {
  return game.conflictSet.value.has(`${r},${c}`)
}

function isTrying(r, c) {
  const t = game.tryingCell.value
  return t !== null && t.row === r && t.col === c
}

function heatVal(r, c) {
  if (!game.heatmap.value) return 0
  return game.heatmap.value.map[r][c] / game.heatmap.value.max
}

function cellClasses(idx) {
  const r = row(idx)
  const c = col(idx)
  const light = (r + c) % 2 === 0
  const classes = [light ? 'light' : 'dark']

  if (isConflict(r, c)) {
    classes.push('has-conflict')
  } else if (hasQueen(r, c) && game.mode.value !== 'solving') {
    // 只在非求解模式下高亮安全皇后
  }

  if (isTrying(r, c)) {
    classes.push('is-trying')
  }

  // 热力图模式下, 无皇后的格子若有热度则添加类
  if (game.showHeatmap.value && heatVal(r, c) > 0 && !hasQueen(r, c)) {
    classes.push('has-heat')
  }

  return classes
}
</script>

<style scoped>
/* ====== 响应式格子尺寸 ======
   移动端: 8 列填满可用宽度 (扣除边距 + 行标签 ~50px)
   桌面端: 固定 60px 舒适尺寸
   ============================ */
.board-container {
  --cell-size: clamp(36px, calc((100vw - 56px) / 8), 60px);
  --label-font: clamp(10px, 2.2vw, 13px);
  --board-border: clamp(2px, 0.5vw, 3px);
  display: flex;
  flex-direction: column;
  align-items: center;
  user-select: none;
}

/* ---- 列标签 ---- */
.col-labels {
  display: flex;
  width: calc(var(--cell-size) * 8 + var(--board-border) * 2);
  padding-left: clamp(22px, 5vw, 28px);
  margin-bottom: 2px;
}
.col-labels .label {
  flex: 1;
  text-align: center;
  font-size: var(--label-font);
  color: #888;
  font-weight: 600;
}

/* ---- 行标签 + 棋盘 ---- */
.board-row-wrapper {
  display: flex;
  align-items: stretch;
}
.row-labels {
  display: flex;
  flex-direction: column;
  width: clamp(22px, 5vw, 28px);
  padding-right: 3px;
}
.row-labels .label {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--label-font);
  color: #888;
  font-weight: 600;
}

/* ---- 棋盘网格 ---- */
.board {
  display: grid;
  grid-template-columns: repeat(8, var(--cell-size));
  grid-template-rows: repeat(8, var(--cell-size));
  border: var(--board-border) solid #4a4a5a;
  border-radius: 6px;
  overflow: hidden;
  box-shadow:
    0 0 30px rgba(100, 100, 180, 0.15),
    0 4px 20px rgba(0, 0, 0, 0.4);
  transition: box-shadow 0.3s;
}
.board.readonly {
  cursor: default;
}
.board:not(.readonly):hover {
  box-shadow:
    0 0 40px rgba(120, 120, 200, 0.25),
    0 6px 24px rgba(0, 0, 0, 0.5);
}

/* ---- 格子 ---- */
.cell {
  position: relative;
  cursor: pointer;
  transition: background-color 0.2s, box-shadow 0.2s;
  /* 小棋盘上 touch 区域更友好 */
  min-width: 36px;
  min-height: 36px;
}
.readonly .cell {
  cursor: default;
}

/* 棋盘配色 */
.cell.light {
  background: #e8d5b7;
}
.cell.dark {
  background: #b58863;
}

/* 悬停效果 — 桌面端 */
@media (hover: hover) and (pointer: fine) {
  .board:not(.readonly) .cell:hover {
    box-shadow: inset 0 0 0 3px rgba(255, 255, 255, 0.5);
    z-index: 1;
  }
}

/* 冲突格子 */
.cell.light.has-conflict {
  background: #f0c0c0;
}
.cell.dark.has-conflict {
  background: #c07070;
}

/* 回溯尝试中的格子 */
.cell.is-trying {
  box-shadow: inset 0 0 0 3px #ff9800;
  z-index: 2;
  animation: try-glow 0.6s ease-in-out infinite alternate;
}
@keyframes try-glow {
  from { box-shadow: inset 0 0 0 3px rgba(255, 152, 0, 0.4); }
  to   { box-shadow: inset 0 0 0 3px rgba(255, 152, 0, 0.9); }
}

/* 尝试标记 (无皇后时的占位点) */
.try-marker {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}
.try-marker::after {
  content: '';
  width: max(10px, 30%);
  height: max(10px, 30%);
  border-radius: 50%;
  background: #ff9800;
  opacity: 0.6;
  animation: pulse-dot 0.4s ease-in-out infinite alternate;
}
@keyframes pulse-dot {
  from { transform: scale(0.8); opacity: 0.4; }
  to   { transform: scale(1.1); opacity: 0.8; }
}

/* 热力图背景层 */
.heat-layer {
  position: absolute;
  inset: max(2px, 8%);
  border-radius: 50%;
  background: radial-gradient(circle, #7c4dff 0%, transparent 70%);
  z-index: 0;
  transition: opacity 0.3s;
}

.cell.has-heat.light {
  background: #e0d0c8;
}
.cell.has-heat.dark {
  background: #a87a68;
}

/* 提示 */
.hint {
  margin-top: 10px;
  font-size: clamp(10px, 2.2vw, 12px);
  color: #666;
  text-align: center;
}
</style>
