/**
 * 倒计时
 *
 * 用于「发送邮件验证码」后的冷却提示。注册与找回密码页面此前各写了一份
 * setInterval，且都只在自己页面里清理。
 *
 * 组件卸载时会自动清除定时器，避免在页面离开后继续触发。
 *
 * 返回 reactive 对象而非裸 ref：模板里通过 `countdown.remaining` 访问时
 * 才能被 Vue 自动解包。
 */
export function useCountdown(seconds = 60) {
  /** 剩余秒数 */
  const remaining = ref(0)

  let timer: ReturnType<typeof setInterval> | null = null

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  /** 开始（或重置为 from）倒计时 */
  function start(from: number = seconds) {
    stop()
    remaining.value = from
    timer = setInterval(() => {
      remaining.value -= 1
      if (remaining.value <= 0) {
        remaining.value = 0
        stop()
      }
    }, 1000)
  }

  onUnmounted(stop)

  return reactive({
    remaining,
    start,
    stop
  })
}
