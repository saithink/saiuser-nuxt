<script setup lang="ts">
useSeoMeta({
  title: '在线演示',
  description: '体验SaiAdmin框架开发的在线演示站点'
})

// 演示站点数据
const demoSites = [
  {
    id: 1,
    title: 'SaiAdmin 5.x',
    description: '企业级后台管理系统，集成了完整的权限管理、用户管理、菜单管理、日志审计等功能模块。采用Vue3 + JavaScript + Arco Design Vue技术栈，提供流畅的操作体验。',
    image: 'https://picsum.photos/seed/demo1/800/450',
    url: 'http://admin.saithink.top',
    features: ['权限管理', '用户中心', '数据报表', '系统监控'],
    account: {
      username: 'admin',
      password: '123456'
    },
    badge: '管理平台'
  },
  {
    id: 2,
    title: 'SaiAdmin 6.x',
    description: '企业级后台管理系统，集成了完整的权限管理、用户管理、菜单管理、日志审计等功能模块。采用Vue3 + TypeScript + Element Plus技术栈，提供流畅的操作体验。',
    image: 'https://picsum.photos/seed/demo2/800/450',
    url: 'https://demo.saithink.top',
    features: ['权限管理', '用户中心', '数据报表', '系统监控'],
    account: {
      username: 'demo',
      password: '123456'
    },
    badge: '管理平台'
  },
  {
    id: 5,
    title: 'SaiShop 5.x',
    description: '移动端商城应用，基于uni-app开发，支持iOS、Android、H5多端运行。',
    image: 'https://picsum.photos/seed/demo5/800/450',
    url: 'https://demo.saithink.top/',
    features: ['跨端运行', '在线设计', '支付功能', '用户管理'],
    account: {
      username: 'admin',
      password: '123456'
    },
    badge: '移动端'
  },
  {
    id: 3,
    title: 'SaiMulti 5.x',
    description: '多租户开发框架-管理端',
    image: 'https://picsum.photos/seed/demo3/800/450',
    url: 'http://multi.saithink.top',
    features: ['权限管理', '用户中心', '数据报表', '系统监控'],
    account: {
      username: 'admin',
      password: '123456'
    },
    badge: 'Saas'
  },
  {
    id: 4,
    title: 'SaiMulti 5.x',
    description: '多租户开发框架-租户端',
    image: 'https://picsum.photos/seed/demo4/800/450',
    url: 'http://10001.saithink.top',
    features: ['权限管理', '用户中心', '数据报表', '系统监控'],
    account: {
      username: 'admin',
      password: '123456'
    },
    badge: 'Saas'
  },
  {
    id: 6,
    title: 'SaiFlow 5.x',
    description: '工作流设计器',
    image: 'https://picsum.photos/seed/demo6/800/450',
    url: 'https://demo.saithink.top/',
    features: ['在线设计', '流程审批', '用户管理'],
    account: {
      username: 'admin',
      password: '123456'
    },
    badge: '流程设计器'
  }
]
</script>

<template>
  <UContainer>
    <!-- 页面标题区域 -->
    <UPageHeader
      title="在线演示"
      description="体验SaiAdmin框架开发的在线演示站点"
      :ui="{
        container: 'flex flex-col items-center justify-center text-center gap-4'
      }"
    />

    <UPageBody>
      <!-- 演示卡片网格 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="site in demoSites"
          :key="site.id"
          class="group relative bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-gray-800"
        >
          <!-- 徽章 -->
          <div
            v-if="site.badge"
            class="absolute top-4 right-4 z-10 px-3 py-1 text-xs font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-full shadow-lg"
          >
            {{ site.badge }}
          </div>

          <!-- 图片区域 -->
          <div class="relative overflow-hidden aspect-video">
            <img
              :src="site.image"
              :alt="site.title"
              class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            >
            <!-- 图片遮罩 -->
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <!-- 悬浮按钮 -->
            <div class="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
              <UButton
                :to="site.url"
                target="_blank"
                size="lg"
                class="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500"
              >
                <UIcon
                  name="i-heroicons-play-circle"
                  class="w-5 h-5 mr-2"
                />
                立即体验
              </UButton>
            </div>
          </div>

          <!-- 内容区域 -->
          <div class="p-6 space-y-4">
            <!-- 标题 -->
            <h3 class="text-xl font-bold text-gray-900 dark:text-white">
              {{ site.title }}
            </h3>

            <!-- 描述 -->
            <p class="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              {{ site.description }}
            </p>

            <!-- 特性标签 -->
            <div class="flex flex-wrap gap-2">
              <span
                v-for="feature in site.features"
                :key="feature"
                class="px-2.5 py-1 text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded-full"
              >
                {{ feature }}
              </span>
            </div>

            <!-- 分隔线 -->
            <div class="border-t border-gray-100 dark:border-gray-800 pt-4">
              <!-- 账号信息 -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <div class="flex items-center gap-2">
                    <UIcon
                      name="i-heroicons-user"
                      class="w-4 h-4 text-gray-400"
                    />
                    <span class="text-sm text-gray-500 dark:text-gray-400">账号：</span>
                    <code class="px-2 py-0.5 text-sm font-mono text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded">
                      {{ site.account.username }}
                    </code>
                  </div>
                  <div class="flex items-center gap-2">
                    <UIcon
                      name="i-heroicons-key"
                      class="w-4 h-4 text-gray-400"
                    />
                    <span class="text-sm text-gray-500 dark:text-gray-400">密码：</span>
                    <code class="px-2 py-0.5 text-sm font-mono text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded">
                      {{ site.account.password }}
                    </code>
                  </div>
                </div>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="flex gap-3 pt-2">
              <UButton
                :to="site.url"
                target="_blank"
                block
                size="lg"
              >
                <UIcon
                  name="i-heroicons-arrow-top-right-on-square"
                  class="w-4 h-4 mr-2"
                />
                访问演示站
              </UButton>
              <UButton
                variant="outline"
                size="lg"
                class="shrink-0"
                @click="useClipboard().copy(`账号: ${site.account.username} 密码: ${site.account.password}`)"
              >
                <UIcon
                  name="i-heroicons-clipboard-document"
                  class="w-4 h-4"
                />
              </UButton>
            </div>
          </div>
        </div>
      </div>
    </UPageBody>
  </UContainer>
</template>
