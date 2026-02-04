<script setup lang="ts">
import { useCmsApi } from '~/api/cms'

const route = useRoute()
const toast = useToast()

// 获取文章路径
const slug = computed(() => {
  const params = route.params.slug
  if (Array.isArray(params)) {
    return params.join('/')
  }
  return params || ''
})

// 从API获取文章内容
const cmsApi = useCmsApi()
const { data: postData } = await cmsApi.getArticle(Number(slug.value))
const { data: randomData } = await cmsApi.getRandom(3)
cmsApi.readArticle(Number(slug.value))

// 获取上下篇文章
const { data: surroundData } = await cmsApi.getSurround(Number(slug.value))

// SEO配置
const title = computed(() => postData?.title || '')
const description = computed(() => postData?.describe || '')

useSeoMeta({
  title: title.value,
  ogTitle: title.value,
  description: description.value,
  ogDescription: description.value
})

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// 分享功能
const shareUrl = computed(() => {
  if (typeof window !== 'undefined') {
    return window.location.href
  }
  return ''
})

const copyLink = async () => {
  if (typeof navigator !== 'undefined') {
    await navigator.clipboard.writeText(shareUrl.value)
    toast.add({
      title: '复制成功',
      description: '链接已复制',
      color: 'success'
    })
  }
}
</script>

<template>
  <div
    v-if="postData"
    class="min-h-screen bg-gray-50 dark:bg-gray-950"
  >
    <!-- Hero Header with Cover Image -->
    <div class="relative">
      <!-- Cover Image -->
      <div class="h-[300px] md:h-[400px] lg:h-[450px] overflow-hidden">
        <img
          v-if="postData.image"
          :src="postData.image"
          :alt="postData.title"
          class="w-full h-full object-cover"
        >
        <div
          v-else
          class="w-full h-full bg-gradient-to-br from-primary-400 to-indigo-600"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/50 to-transparent" />
      </div>

      <!-- Header Content -->
      <UContainer class="relative -mt-48 md:-mt-60">
        <div class="max-w-3xl mx-auto text-center text-white pb-8">
          <!-- Badge & Date -->
          <div class="flex items-center justify-center gap-3 mb-4">
            <span class="text-gray-300 text-sm">发布时间</span>
            <span class="text-gray-300">·</span>
            <time class="text-gray-300 text-sm">{{ formatDate(postData.create_time) }}</time>
            <span class="text-gray-300">·</span>
            <div class="flex items-center gap-1 text-gray-300 text-sm">
              <UIcon
                name="i-lucide-eye"
                class="w-4 h-4"
              />
              <span>{{ postData.views || 0 }} 阅读</span>
            </div>
          </div>

          <!-- Title -->
          <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
            {{ postData.title }}
          </h1>

          <!-- Description -->
          <p class="text-gray-300 text-lg max-w-2xl mx-auto mb-6">
            {{ postData.describe }}
          </p>

          <!-- Authors -->
          <div class="flex items-center justify-center gap-3">
            <div
              v-if="postData.username"
              class="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <UAvatar
                :src="postData.avatar"
                alt="Author avatar"
                size="sm"
              />
              <span class="text-white font-medium">{{ postData.username }}</span>
            </div>
            <div
              v-else
              class="flex items-center gap-2"
            >
              <span class="text-white font-medium">{{ postData.author }}</span>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8 md:py-12">
      <div class="max-w-4xl mx-auto">
        <UCard
          class="mb-8"
          :ui="{
            body: 'p-6 md:p-10'
          }"
        >
          <!-- Article Content -->
          <article class="prose prose-lg dark:prose-invert max-w-none">
            <MDC
              v-if="postData.content"
              :value="postData.content"
            />
          </article>

          <!-- Share Section -->
          <div class="mt-10 pt-6 border-t border-gray-100 dark:border-gray-800">
            <div class="flex items-center justify-between flex-wrap gap-4">
              <div class="flex items-center gap-2 text-gray-500">
                <UIcon
                  name="i-lucide-share-2"
                  class="w-4 h-4"
                />
                <span class="text-sm font-medium">分享文章</span>
              </div>
              <div class="flex items-center gap-2">
                <UButton
                  icon="i-lucide-twitter"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :to="`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(postData.title)}`"
                  target="_blank"
                />
                <UButton
                  icon="i-lucide-facebook"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  :to="`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`"
                  target="_blank"
                />
                <UButton
                  icon="i-lucide-link"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  @click="copyLink"
                />
              </div>
            </div>
          </div>
        </UCard>

        <!-- Navigation: Previous / Next -->
        <div
          v-if="surroundData"
          class="mb-8"
        >
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Previous -->
            <NuxtLink
              v-if="surroundData.prev"
              :to="`/article/${surroundData.prev.id}`"
              class="group block p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
            >
              <div class="flex items-center gap-2 text-gray-400 text-sm mb-2">
                <UIcon
                  name="i-lucide-arrow-left"
                  class="w-4 h-4"
                />
                上一篇
              </div>
              <h4 class="font-medium text-gray-700 dark:text-gray-200 group-hover:text-primary-500 transition-colors line-clamp-1">
                {{ surroundData.prev.title }}
              </h4>
            </NuxtLink>
            <div v-else />

            <!-- Next -->
            <NuxtLink
              v-if="surroundData.next"
              :to="`/article/${surroundData.next.id}`"
              class="group block p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-primary-200 dark:hover:border-primary-800 transition-colors text-right"
            >
              <div class="flex items-center justify-end gap-2 text-gray-400 text-sm mb-2">
                下一篇
                <UIcon
                  name="i-lucide-arrow-right"
                  class="w-4 h-4"
                />
              </div>
              <h4 class="font-medium text-gray-700 dark:text-gray-200 group-hover:text-primary-500 transition-colors line-clamp-1">
                {{ surroundData.next.title }}
              </h4>
            </NuxtLink>
          </div>
        </div>

        <!-- Related Posts -->
        <div
          v-if="randomData && randomData.length > 0"
          class="mt-12"
        >
          <div class="flex items-center gap-2 mb-6">
            <UIcon
              name="i-lucide-sparkles"
              class="w-5 h-5 text-primary-500"
            />
            <h3 class="text-xl font-bold text-gray-800 dark:text-white">
              随机推荐
            </h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ArticleCard
              v-for="relatedPost in randomData"
              :key="relatedPost.id"
              :post="relatedPost"
            />
          </div>
        </div>

        <!-- Back to Blog -->
        <div class="mt-12 text-center">
          <UButton
            to="/article"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-left"
            label="返回文章列表"
          />
        </div>
      </div>
    </UContainer>
  </div>
</template>
