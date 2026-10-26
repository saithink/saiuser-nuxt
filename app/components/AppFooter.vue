<script setup lang="ts">
import type { SiteInfo } from '~/types/cms'
import { useAuthApi } from '~/api/auth'

const columns = [{
  label: '使用指南',
  children: [{
    label: '帮助中心'
  }, {
    label: '文档',
    to: 'https://saithink.top/',
    target: '_blank'
  }, {
    label: '更新日志',
    to: 'https://github.com/saithink/saiadmin/releases',
    target: '_blank'
  }]
}, {
  label: '鸣谢',
  children: [{
    label: 'PHP',
    to: 'https://www.php.net',
    target: '_blank'
  }, {
    label: 'Vue',
    to: 'https://vuejs.org',
    target: '_blank'
  }, {
    label: 'Element Plus',
    to: 'https://element-plus.org',
    target: '_blank'
  }, {
    label: 'Nuxt',
    to: 'https://nuxt.com',
    target: '_blank'
  }]
}, {
  label: '友情链接',
  children: [{
    label: 'Webman',
    to: 'https://www.workerman.net/webman',
    target: '_blank'
  }, {
    label: 'Art Design Pro',
    to: 'https://www.artd.pro',
    target: '_blank'
  }, {
    label: 'Wot UI',
    to: 'https://wot-ui.cn',
    target: '_blank'
  }]
}]

/**
 * 站点配置（版权信息 / 备案号）由后台「站点配置」维护，
 * 经前台接口 /common/index/siteInfo 读取。
 *
 * 页脚被 default 布局与 error.vue 复用，接口异常时静默降级为空，
 * 不能阻塞页面渲染，因此用 lazy + 捕获错误的方式取数。
 */
const { data: siteInfo } = await useAsyncData('site-info', async () => {
  try {
    const res = await useAuthApi().siteInfo()
    return (res.data ?? null) as SiteInfo | null
  } catch {
    // 后端不可达或站点信息未配置时，页脚仅展示固定版权文案
    return null
  }
}, {
  // 配置类数据基本不变，避免客户端导航重复请求
  lazy: true,
  dedupe: 'defer'
})

const copyright = computed(() => siteInfo.value?.site_copyright || '')
const recordNumber = computed(() => siteInfo.value?.site_record_number || '')
</script>

<template>
  <USeparator
    icon="i-simple-icons-nuxt"
    class="h-px"
  />

  <UFooter :ui="{ top: 'border-b border-default' }">
    <template #top>
      <UContainer>
        <UFooterColumns :columns="columns" />
      </UContainer>
    </template>

    <template #left>
      <p class="text-muted text-sm">
        © {{ new Date().getFullYear() }}. <template v-if="copyright">
          {{ copyright }}
        </template> 版权所有 <template v-if="recordNumber">
          |
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            class="text-muted hover:text-primary"
          >{{ recordNumber }}</a>
        </template>
      </p>
    </template>

    <template #right>
      <UButton
        to="https://gitee.com/saigroup/saiadmin"
        target="_blank"
        icon="i-simple-icons-gitee"
        aria-label="SaiAdmin on Gitee"
        color="neutral"
        variant="ghost"
      />
      <UButton
        to="https://github.com/saithink/saiadmin"
        target="_blank"
        icon="i-simple-icons-github"
        aria-label="SaiAdmin on GitHub"
        color="neutral"
        variant="ghost"
      />
    </template>
  </UFooter>
</template>
