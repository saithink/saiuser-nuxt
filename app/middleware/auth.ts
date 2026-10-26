/**
 * 登录态守卫
 *
 * 在进入用户中心前统一校验，避免各页面用 onMounted 自行判断导致：
 * 1. 先渲染出「未登录」的个人中心外壳，再跳转登录页（视觉闪烁）；
 * 2. 子页面的 setup 早于父组件 onMounted 执行，未登录时仍会打出已鉴权的接口请求。
 *
 * 由 app/pages/personal.vue 通过 definePageMeta 挂载，
 * 嵌套路由下会覆盖 /personal 下的全部子页面。
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const { user, getToken, fetchUserInfo } = useUser()

  if (!getToken()) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 已经有用户信息就不重复请求
  if (user.value) {
    return
  }

  // 有 token 但尚未拉取过用户信息：向服务端确认一次
  const info = await fetchUserInfo()
  if (!info) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
