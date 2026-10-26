import { useAuthApi } from '~/api/auth'

/**
 * 图片验证码
 *
 * 登录 / 注册 / 找回密码三个页面此前各自复制了一份状态与刷新逻辑，
 * 改动其中一处就要同步三处，容易漏。
 *
 * 返回 reactive 对象而非裸 ref：模板里通过 `captcha.xxx` 访问时
 * 才能被 Vue 自动解包（裸 ref 嵌套在普通对象里不会解包）。
 */
export function useCaptcha() {
  const authApi = useAuthApi()
  const toast = useToast()

  /** 验证码图片（base64） */
  const image = ref('')
  /** 本次验证码的 uuid，提交时需与输入一起带上 */
  const uuid = ref('')
  /** 用户输入的验证码 */
  const code = ref('')
  const loading = ref(false)

  /**
   * 拉取一张新的验证码
   *
   * 后端通常是一图一 uuid，因此每次刷新都应清空已输入的内容，
   * 避免用户拿着旧 uuid 提交刚输入的新图。
   */
  async function refresh() {
    loading.value = true
    try {
      const res = await authApi.captcha()
      if (res?.data) {
        image.value = res.data.image || ''
        uuid.value = res.data.uuid || ''
        code.value = ''
      }
    } catch {
      toast.add({
        title: '获取验证码失败',
        description: '请稍后重试',
        color: 'error'
      })
    } finally {
      loading.value = false
    }
  }

  /** 输入长度是否达到后端要求 */
  function isFilled() {
    return code.value.length === CAPTCHA_LENGTH
  }

  return reactive({
    image,
    uuid,
    code,
    loading,
    refresh,
    isFilled
  })
}

/** 后端验证码位数 */
export const CAPTCHA_LENGTH = 4
