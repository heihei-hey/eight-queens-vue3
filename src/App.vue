<template>
  <div class="app">
    <header class="header">
      <h1>八皇后问题</h1>
      <span class="subtitle">回溯算法可视化</span>
    </header>

    <!-- ====== 规则面板 ====== -->
    <section class="rules-card" :class="{ open: showRules }">
      <div class="rules-header" @click="showRules = !showRules" role="button" tabindex="0">
        <span class="rules-title">📖 游戏规则</span>
        <span class="rules-arrow">{{ showRules ? '▼' : '▶' }}</span>
      </div>
      <div v-if="showRules" class="rules-body">
        <ul>
          <li><strong>目标：</strong>在 8×8 棋盘上放置 <em>8 个皇后</em>，使她们<strong>互不攻击</strong>。</li>
          <li><strong>攻击范围：</strong>皇后可以攻击 <em>同行</em>、<em>同列</em>、<em>同对角线（斜线）</em> 上的任意棋子。</li>
          <li><strong>操作：</strong>点击棋盘格子放置皇后，再次点击移除。<span class="highlight-red">红色高亮</span>表示冲突。</li>
          <li><strong>求解：</strong>点击「自动求解」观察回溯算法的搜索过程，找到全部 <strong>92</strong> 种解法后可逐一浏览。</li>
          <li>每次放置/移除/冲突均有<strong>音效反馈</strong>，冲突时发出警告音。</li>
        </ul>
      </div>
    </section>

    <main class="main-layout">
      <ChessBoard />
      <ControlPanel />
    </main>

    <footer class="footer">
      经典八皇后问题共有 <strong>92</strong> 种解法 · 回溯算法探索约 15,720 个节点
    </footer>
  </div>
</template>

<script setup>
import { ref, provide } from 'vue'
import ChessBoard from './components/ChessBoard.vue'
import ControlPanel from './components/ControlPanel.vue'
import { useEightQueens } from './composables/useEightQueens.js'
import { useSound } from './composables/useSound.js'

const showRules = ref(false)
const sound = useSound()

const game = useEightQueens({
  onPlace: () => sound.playPlace(),
  onRemove: () => sound.playRemove(),
  onConflict: () => sound.playConflict(),
  onStep: () => sound.playStep(),
  onSolution: () => sound.playSolution(),
})

provide('game', game)
</script>

<style scoped>
.app {
  max-width: 900px;
  margin: 0 auto;
  padding: 16px 8px 32px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header {
  text-align: center;
  margin-bottom: 14px;
}

.header h1 {
  font-size: clamp(20px, 6vw, 28px);
  font-weight: 700;
  letter-spacing: 2px;
  color: #f0e6d3;
  margin-bottom: 2px;
}

.subtitle {
  font-size: clamp(11px, 3vw, 14px);
  color: #888;
  letter-spacing: 3px;
  text-transform: uppercase;
}

/* ====== 规则卡片 ====== */
.rules-card {
  width: 100%;
  max-width: 480px;
  margin-bottom: 16px;
  border: 1px solid #2a2a3e;
  border-radius: 10px;
  background: #14142a;
  overflow: hidden;
  transition: border-color 0.2s;
}
.rules-card.open {
  border-color: #4a4a6e;
}

.rules-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  cursor: pointer;
  user-select: none;
  transition: background 0.2s;
  -webkit-tap-highlight-color: transparent;
}
.rules-header:hover {
  background: #1c1c38;
}

.rules-title {
  font-size: 14px;
  font-weight: 600;
  color: #d0d0e0;
}

.rules-arrow {
  font-size: 11px;
  color: #888;
}

.rules-body {
  padding: 0 16px 14px;
  border-top: 1px solid #2a2a3e;
}

.rules-body ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.rules-body li {
  padding: 5px 0;
  font-size: 13px;
  color: #b0b0c0;
  line-height: 1.6;
  position: relative;
  padding-left: 14px;
}

.rules-body li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: #7c4dff;
}

.rules-body li strong {
  color: #e0d8c0;
}

.rules-body li em {
  color: #f0c040;
  font-style: normal;
}

.highlight-red {
  color: #e53935;
  font-weight: 600;
}

@media (min-width: 680px) {
  .rules-card {
    max-width: 780px;
  }
  .rules-body {
    padding: 4px 20px 16px;
  }
}

/* ====== 主布局 ====== */
.main-layout {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
  width: 100%;
}

/* 桌面端: 棋盘面板并排 */
@media (min-width: 680px) {
  .app {
    padding: 24px 20px 40px;
  }
  .header {
    margin-bottom: 20px;
  }
  .main-layout {
    flex-direction: row;
    gap: 32px;
    align-items: flex-start;
    justify-content: center;
  }
}

.footer {
  margin-top: 24px;
  font-size: clamp(11px, 2.5vw, 13px);
  color: #555;
  text-align: center;
  padding: 0 12px;
}

.footer strong {
  color: #f0c040;
}
</style>
