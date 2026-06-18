import { ref, computed, readonly } from 'vue'

/**
 * useEightQueens — 八皇后问题全部状态与算法逻辑
 *
 * 状态机: manual → solving → browse → manual …
 *   manual  用户自由点击棋盘放置/移除皇后, 实时检测冲突
 *   solving 回溯算法运行中, 棋盘由算法控制, 不可交互
 *   browse  浏览已找到的所有解法, 棋盘只读
 */
export function useEightQueens(callbacks = {}) {
  const { onPlace, onRemove, onConflict, onStep, onSolution } = callbacks
  const fire = (fn) => { if (typeof fn === 'function') fn() }

  // ========================= 响应式状态 =========================

  /** 当前棋盘上的皇后 [{ row, col }, …] */
  const queens = ref([])

  /** 回溯已找到的全部解法, 每个解法是 8 个 { row, col } 的数组 */
  const allSolutions = ref([])

  /** 当前正在浏览第几个解法 (0-based) */
  const currentIndex = ref(0)

  /** 'manual' | 'solving' | 'browse' */
  const mode = ref('manual')

  /** 回溯动画是否在运行 */
  const isRunning = ref(false)

  /** 动画延迟 (ms), 控制回溯速度 */
  const speed = ref(200)

  /** 回溯正在尝试的格子 { row, col } | null */
  const tryingCell = ref(null)

  /** 热力图开关 */
  const showHeatmap = ref(false)

  /** 已探索的节点数 (统计用) */
  const exploredNodes = ref(0)

  // ========================= 派生状态 =========================

  /** 冲突格子集合: key = "row,col" */
  const conflictSet = computed(() => {
    const set = new Set()
    const qs = queens.value
    for (let i = 0; i < qs.length; i++) {
      for (let j = i + 1; j < qs.length; j++) {
        const a = qs[i]
        const b = qs[j]
        if (
          a.row === b.row ||
          a.col === b.col ||
          Math.abs(a.row - b.row) === Math.abs(a.col - b.col)
        ) {
          set.add(`${a.row},${a.col}`)
          set.add(`${b.row},${b.col}`)
        }
      }
    }
    return set
  })

  const solutionCount = computed(() => allSolutions.value.length)

  const hasSolutions = computed(() => allSolutions.value.length > 0)

  /**
   * 热力图: 统计所有解法中每个格子出现皇后的次数
   * 返回 { map: number[][], max: number } | null
   */
  const heatmap = computed(() => {
    if (!showHeatmap.value || allSolutions.value.length === 0) return null
    const map = Array.from({ length: 8 }, () => Array(8).fill(0))
    let max = 1
    for (const sol of allSolutions.value) {
      for (const { row, col } of sol) {
        map[row][col]++
        if (map[row][col] > max) max = map[row][col]
      }
    }
    return { map, max }
  })

  const displayText = computed(() => {
    if (mode.value === 'solving') {
      if (isRunning.value) return `搜索中… 已找到 ${solutionCount.value} 种解法`
      return '搜索完成'
    }
    if (mode.value === 'browse' && hasSolutions.value) {
      return `第 ${currentIndex.value + 1} / ${solutionCount.value} 种解法`
    }
    if (mode.value === 'manual') {
      return `已放置 ${queens.value.length} / 8 个皇后`
    }
    return ''
  })

  // ========================= 工具函数 =========================

  /** 检查在 placement[row] = col 是否安全 (只检查 0…row-1 行) */
  function isSafe(placement, row, col) {
    for (let r = 0; r < row; r++) {
      if (
        placement[r] === col ||
        Math.abs(r - row) === Math.abs(placement[r] - col)
      ) {
        return false
      }
    }
    return true
  }

  /** placement → queens 数组 (取 0…maxRow 行) */
  function placementToQueens(placement, maxRow) {
    const result = []
    for (let r = 0; r <= maxRow; r++) {
      if (placement[r] >= 0) {
        result.push({ row: r, col: placement[r] })
      }
    }
    return result
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  // ========================= 核心方法 =========================

  /**
   * 点击棋盘格子: 手动模式下放置/移除皇后
   */
  function toggleCell(row, col) {
    if (mode.value !== 'manual') {
      // 从其他模式切回手动, 清空棋盘
      stopSolving()
      mode.value = 'manual'
      queens.value = []
      currentIndex.value = 0
    }

    const idx = queens.value.findIndex((q) => q.row === row && q.col === col)
    const conflictsBefore = conflictSet.value.size

    if (idx >= 0) {
      // 移除已有皇后
      queens.value = [
        ...queens.value.slice(0, idx),
        ...queens.value.slice(idx + 1),
      ]
      fire(onRemove)
    } else if (queens.value.length < 8) {
      // 放置新皇后
      queens.value = [...queens.value, { row, col }]
      fire(onPlace)

      // 放置后检测是否产生冲突（需要 nextTick 后取值，这里用 setTimeout 0）
      setTimeout(() => {
        if (conflictSet.value.size > conflictsBefore) {
          fire(onConflict)
        }
      }, 0)
    }
  }

  /**
   * 启动回溯求解 (含动画)
   *
   * 第一阶段: 动画展示, 直到找到第一个解
   * 第二阶段: turbo 模式 (无动画) 迅速找出剩余 91 个解
   */
  async function startSolving() {
    if (isRunning.value) return

    mode.value = 'solving'
    isRunning.value = true
    queens.value = []
    allSolutions.value = []
    exploredNodes.value = 0
    tryingCell.value = null

    const placement = Array(8).fill(-1)
    let firstFound = false

    async function backtrack(row) {
      if (!isRunning.value) return

      if (row === 8) {
        // 找到一个解
        const solution = []
        for (let r = 0; r < 8; r++) {
          solution.push({ row: r, col: placement[r] })
        }
        allSolutions.value = [...allSolutions.value, solution]
        fire(onSolution)

        if (!firstFound) {
          firstFound = true
          // 短暂展示第一个解
          await delay(Math.min(speed.value * 3, 1000))
          if (!isRunning.value) return
          // 此后进入 turbo 模式
        }
        return
      }

      for (let col = 0; col < 8; col++) {
        if (!isRunning.value) return
        exploredNodes.value++

        if (firstFound) {
          /* ---- turbo 模式: 无动画 ---- */
          if (isSafe(placement, row, col)) {
            placement[row] = col
            await backtrack(row + 1)
            placement[row] = -1
          }
        } else {
          /* ---- 动画模式: 逐步展示 ---- */
          tryingCell.value = { row, col }
          fire(onStep)
          await delay(speed.value)
          if (!isRunning.value) return

          if (isSafe(placement, row, col)) {
            placement[row] = col
            queens.value = placementToQueens(placement, row)
            fire(onPlace)
            await backtrack(row + 1)
            placement[row] = -1
            if (isRunning.value) {
              queens.value = placementToQueens(placement, row - 1)
              fire(onRemove)
            }
          }
          // 不安全: conflictSet 自动标红 (但回溯保证了这里不会有冲突)
        }
      }

      if (!firstFound) {
        tryingCell.value = null
      }
    }

    await backtrack(0)

    isRunning.value = false
    tryingCell.value = null

    if (allSolutions.value.length > 0) {
      mode.value = 'browse'
      currentIndex.value = 0
      queens.value = [...allSolutions.value[0]]
    } else {
      mode.value = 'manual'
    }
  }

  /** 停止求解 */
  function stopSolving() {
    isRunning.value = false
    tryingCell.value = null
  }

  /** 下一个解法 */
  function nextSolution() {
    if (!hasSolutions.value) return
    currentIndex.value = (currentIndex.value + 1) % allSolutions.value.length
    queens.value = [...allSolutions.value[currentIndex.value]]
  }

  /** 上一个解法 */
  function prevSolution() {
    if (!hasSolutions.value) return
    const len = allSolutions.value.length
    currentIndex.value = (currentIndex.value - 1 + len) % len
    queens.value = [...allSolutions.value[currentIndex.value]]
  }

  /** 重置一切 */
  function reset() {
    stopSolving()
    queens.value = []
    allSolutions.value = []
    currentIndex.value = 0
    mode.value = 'manual'
    tryingCell.value = null
    showHeatmap.value = false
    exploredNodes.value = 0
  }

  /** 切换到浏览模式 */
  function enterBrowseMode() {
    if (!hasSolutions.value) return
    stopSolving()
    mode.value = 'browse'
    queens.value = [...allSolutions.value[currentIndex.value]]
  }

  // ========================= 导出 =========================

  return {
    // 状态
    queens,
    allSolutions: readonly(allSolutions),
    currentIndex,
    mode,
    isRunning,
    speed,
    tryingCell,
    showHeatmap,
    exploredNodes,
    // 派生
    conflictSet,
    solutionCount,
    hasSolutions,
    heatmap,
    displayText,
    // 方法
    toggleCell,
    startSolving,
    stopSolving,
    nextSolution,
    prevSolution,
    reset,
    enterBrowseMode,
  }
}
