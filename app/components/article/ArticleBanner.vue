<script setup lang="ts">
import type { ArticleBanner } from '~/types/cms'

const props = defineProps<{
  posts: ArticleBanner[]
}>()

const currentIndex = ref(0)
const isAutoPlaying = ref(true)
let autoPlayTimer: ReturnType<typeof setInterval> | null = null

const currentPost = computed(() => props.posts[currentIndex.value])

const goTo = (index: number) => {
  currentIndex.value = index
  resetAutoPlay()
}

const goNext = () => {
  currentIndex.value = (currentIndex.value + 1) % props.posts.length
  resetAutoPlay()
}

const goPrev = () => {
  currentIndex.value = (currentIndex.value - 1 + props.posts.length) % props.posts.length
  resetAutoPlay()
}

const startAutoPlay = () => {
  if (autoPlayTimer) clearInterval(autoPlayTimer)
  autoPlayTimer = setInterval(() => {
    if (isAutoPlaying.value) {
      currentIndex.value = (currentIndex.value + 1) % props.posts.length
    }
  }, 5000)
}

const resetAutoPlay = () => {
  isAutoPlaying.value = true
  startAutoPlay()
}

onMounted(() => {
  startAutoPlay()
})

onUnmounted(() => {
  if (autoPlayTimer) clearInterval(autoPlayTimer)
})
</script>

<template>
  <div
    v-if="posts.length > 0"
    class="relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-900"
  >
    <!-- Banner Content -->
    <NuxtLink
      :to="currentPost?.url"
      class="block relative h-[320px] md:h-[400px] lg:h-[450px] group cursor-pointer"
    >
      <!-- Background Image -->
      <div class="absolute inset-0">
        <img
          v-if="currentPost?.image"
          :src="currentPost.image"
          :alt="currentPost.title"
          class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        >
        <div
          v-else
          class="w-full h-full bg-gradient-to-br from-primary-400 to-primary-600"
        />
      </div>
      <!-- Gradient Overlay -->
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      <!-- Content -->
      <div class="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-10">
        <div class="max-w-3xl">
          <!-- Title -->
          <h2 class="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 line-clamp-2 group-hover:text-primary-300 transition-colors">
            {{ currentPost?.title }}
          </h2>
          <!-- Description -->
          <p class="text-gray-200 text-sm md:text-base line-clamp-2 mb-4 max-w-2xl">
            {{ currentPost?.remark }}
          </p>
          <!-- Meta Info -->
          <div class="flex items-center gap-4 text-sm text-gray-300">
            <span class="w-1 h-1 rounded-full bg-gray-400" />
            <time>发布时间：{{ currentPost?.create_time || '' }}</time>
          </div>
        </div>
      </div>
    </NuxtLink>

    <!-- Navigation Arrows -->
    <button
      v-if="posts.length > 1"
      class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors text-white"
      @click.prevent="goPrev"
    >
      <UIcon
        name="i-lucide-chevron-left"
        class="w-5 h-5"
      />
    </button>
    <button
      v-if="posts.length > 1"
      class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-colors text-white"
      @click.prevent="goNext"
    >
      <UIcon
        name="i-lucide-chevron-right"
        class="w-5 h-5"
      />
    </button>

    <!-- Indicators -->
    <div
      v-if="posts.length > 1"
      class="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2"
    >
      <button
        v-for="(_, index) in posts"
        :key="index"
        class="w-2 h-2 rounded-full transition-all duration-300"
        :class="index === currentIndex ? 'bg-white w-6' : 'bg-white/50 hover:bg-white/70'"
        @click.prevent="goTo(index)"
      />
    </div>
  </div>
</template>
