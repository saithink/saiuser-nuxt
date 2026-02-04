<script setup lang="ts">
import type { ArticleItem } from '~/types/cms'

defineProps<{
  post: ArticleItem
  featured?: boolean
}>()

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<template>
  <NuxtLink
    :to="`/article/${post.id}`"
    class="group block h-full"
  >
    <UCard
      class="h-full overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
      :ui="{
        body: 'p-0'
      }"
    >
      <!-- Image -->
      <div class="relative overflow-hidden aspect-[16/10]">
        <img
          v-if="post.image"
          :src="post.image"
          :alt="post.title"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        >
        <div
          v-else
          class="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center"
        >
          <UIcon
            name="i-lucide-image"
            class="w-12 h-12 text-gray-300 dark:text-gray-600"
          />
        </div>
      </div>

      <!-- Content -->
      <div class="p-4 md:py-2 md:px-0 flex flex-col gap-3">
        <!-- Title -->
        <h3 class="font-bold text-lg text-gray-800 dark:text-gray-100 line-clamp-2 group-hover:text-primary-500 transition-colors">
          {{ post.title }}
        </h3>

        <!-- describe -->
        <p class="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
          {{ post.describe }}
        </p>

        <!-- Meta -->
        <div class="flex items-center justify-between mt-auto pt-3 border-t border-gray-100 dark:border-gray-800">
          <!-- Author -->
          <div
            class="flex items-center gap-2"
          >
            <span class="text-xs text-gray-500 dark:text-gray-400">{{ post.author }}</span>
          </div>

          <!-- Date -->
          <div class="flex items-center gap-2 text-xs text-gray-400">
            <time>{{ formatDate(post.create_time) }}</time>
          </div>
        </div>
      </div>
    </UCard>
  </NuxtLink>
</template>
