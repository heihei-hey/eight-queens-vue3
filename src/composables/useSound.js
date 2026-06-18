/**
 * useSound — Web Audio API 合成音效
 *
 * 无需外部音频文件，所有声音由振荡器实时合成。
 * 在 iOS 上 AudioContext 需要用户手势后才能播放，
 * 首次交互时自动 resume。
 */
export function useSound() {
  /** @type {AudioContext | null} */
  let ctx = null

  function getCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
    }
    if (ctx.state === 'suspended') {
      ctx.resume()
    }
    return ctx
  }

  /** 播放一个简单音调 */
  function tone(freq, duration, type = 'sine', volume = 0.25, delay = 0) {
    try {
      const c = getCtx()
      const t = c.currentTime + delay
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(volume, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
      osc.connect(gain)
      gain.connect(c.destination)
      osc.start(t)
      osc.stop(t + duration)
    } catch {
      // 静默降级
    }
  }

  // ========= 对外音效方法 =========

  /** 放置皇后 — 清脆上行双音 */
  function playPlace() {
    tone(523, 0.12, 'sine', 0.18)       // C5
    tone(784, 0.18, 'sine', 0.16, 0.06) // G5
  }

  /** 移除皇后 — 柔和下行双音 */
  function playRemove() {
    tone(659, 0.10, 'sine', 0.14)       // E5
    tone(440, 0.14, 'sine', 0.12, 0.05) // A4
  }

  /** 冲突警告 — 低沉嗡声 */
  function playConflict() {
    tone(180, 0.25, 'square', 0.12)
    tone(150, 0.30, 'square', 0.08, 0.08)
  }

  /** 回溯步进 — 极短轻点 */
  function playStep() {
    tone(1200, 0.03, 'sine', 0.06)
  }

  /** 找到解法 — 上行琶音 */
  function playSolution() {
    tone(523, 0.12, 'sine', 0.18)        // C5
    tone(659, 0.12, 'sine', 0.16, 0.08)  // E5
    tone(784, 0.12, 'sine', 0.16, 0.16)  // G5
    tone(1047, 0.25, 'triangle', 0.22, 0.24) // C6
  }

  /** 重置 — 短促结束音 */
  function playReset() {
    tone(330, 0.15, 'triangle', 0.10)
    tone(220, 0.20, 'triangle', 0.08, 0.06)
  }

  return { playPlace, playRemove, playConflict, playStep, playSolution, playReset }
}
