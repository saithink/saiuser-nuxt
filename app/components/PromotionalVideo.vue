<script setup lang="ts">
// 视频资源放在 public/ 而非 app/assets：
// app/assets 里的文件会走 Vite 资源图并被内联/重写，产物无法得到稳定的
// 长期缓存与 HTTP Range 支持；视频这类大且不常变的资源更适合作为静态文件直出。
const sources = [
  { src: '/video/home.webm', type: 'video/webm' },
  { src: '/video/home.mp4', type: 'video/mp4' }
]
</script>

<template>
  <div class="relative">
    <UPageCard
      variant="subtle"
      class="rounded-2xl"
    >
      <video
        class="rounded-xl"
        preload="none"
        poster="/video/home-poster.png"
        controls
        playsinline
      >
        <source
          v-for="source in sources"
          :key="source.type"
          :src="source.src"
          :type="source.type"
        >
        您的浏览器不支持 video 标签。
      </video>
    </UPageCard>
  </div>
</template>
