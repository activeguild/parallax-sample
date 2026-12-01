import type { ImgAutoParallaxElement, ParallaxOptions } from 'img-auto-parallax'
import {
  configure,
  defineImgAutoParallax,
  getGyroPermission,
  isSupported,
  prefersGyro,
  requestGyroPermission,
} from 'img-auto-parallax'
import './style.css'

// ---- 初期設定 -------------------------------------------------------------
const progress = document.querySelector<HTMLProgressElement>('#live-progress')!

configure({
  // モデルのダウンロード進捗
  onProgress: ({ loaded, total }) => {
    if (total)
      progress.value = loaded / total
  },
  // 2 回目以降の訪問でモデル/深度マップを再ダウンロード・再計算しない
  cacheModel: 'cache-api',
  cacheDepthMap: 'indexeddb',
})

// <img-auto-parallax> を登録
defineImgAutoParallax()

// ---- WebGPU 対応状況 -------------------------------------------------------
const support = document.querySelector('#support')!
isSupported().then((ok) => {
  support.textContent = ok ? '利用可能' : '非対応 (通常の画像として表示されます)'
  support.classList.add(ok ? 'ok' : 'ng')
})

// ---- iOS Safari 向け: 傾きセンサーの許可 -----------------------------------
const gyroButton = document.querySelector<HTMLButtonElement>('#gyro')!
if (prefersGyro() && getGyroPermission() === 'prompt') {
  gyroButton.hidden = false
  gyroButton.addEventListener('click', async () => {
    if (await requestGyroPermission() === 'granted')
      gyroButton.remove()
  })
}

// ---- 2. ブラウザ上での推定 -------------------------------------------------
const live = document.querySelector<ImgAutoParallaxElement>('#live')!
const liveState = document.querySelector('#live-state')!
const liveModel = document.querySelector<HTMLSelectElement>('#live-model')!

// data-state 属性の変化を監視して表示に反映
new MutationObserver(() => {
  liveState.textContent = live.state
}).observe(live, { attributes: true, attributeFilter: ['data-state'] })

live.addEventListener('parallax-ready', () => {
  progress.value = 1
})
live.addEventListener('parallax-error', (e) => {
  console.warn('parallax-error', e.detail)
})

liveModel.addEventListener('change', () => {
  progress.value = 0
  live.setAttribute('model', liveModel.value)
})

// ---- 3. プレイグラウンド ---------------------------------------------------
const playground = document.querySelector<ImgAutoParallaxElement>('#playground')!
const controls = document.querySelector<HTMLFormElement>('#controls')!

function apply(): void {
  const options: Record<string, unknown> = {}
  for (const el of Array.from(controls.elements)) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement) || !el.name)
      continue
    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      options[el.name] = el.checked
    }
    else if (el instanceof HTMLInputElement && el.type === 'range') {
      options[el.name] = Number(el.value)
      const output = el.parentElement?.querySelector('output')
      if (output)
        output.textContent = el.value
    }
    else {
      options[el.name] = el.value
    }
  }
  // 各属性は camelCase のプロパティとしても設定できる
  Object.assign(playground, options as ParallaxOptions)
}
controls.addEventListener('input', apply)
apply()

// ---- 4. ロック画面の時計 ---------------------------------------------------
const clock = document.querySelector<HTMLTimeElement>('#clock')!
function tick(): void {
  const now = new Date()
  clock.textContent = now.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
  clock.dateTime = now.toISOString()
}
tick()
setInterval(tick, 10_000)
