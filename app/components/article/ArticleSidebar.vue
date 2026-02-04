<script setup lang="ts">
import type { ArticleItem } from '~/types/cms'

defineProps<{
  popularPosts?: ArticleItem[]
}>()

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Popular Posts -->
    <UCard v-if="popularPosts?.length">
      <template #header>
        <div class="flex items-center gap-2">
          <UIcon
            name="i-lucide-trending-up"
            class="w-4 h-4 text-primary-500"
          />
          <span class="font-semibold text-gray-700 dark:text-gray-200">热门文章</span>
        </div>
      </template>

      <div class="space-y-4">
        <NuxtLink
          v-for="(post, index) in popularPosts"
          :key="post.id"
          :to="`/article/${post.id}`"
          class="flex gap-3 group cursor-pointer"
        >
          <span
            class="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
            :class="index < 3
              ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500'"
          >
            {{ index + 1 }}
          </span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-700 dark:text-gray-200 line-clamp-2 group-hover:text-primary-500 transition-colors">
              {{ post.title }}
            </p>
            <p class="text-xs text-gray-400 mt-1">{{ formatDate(post.create_time) }}</p>
          </div>
        </NuxtLink>
      </div>
    </UCard>
  </div>
</template>
