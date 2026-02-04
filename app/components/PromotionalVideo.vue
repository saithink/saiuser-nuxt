<template>
  <div class="relative">
    <UPageCard
      variant="subtle"
      class="rounded-2xl"
    >
      <video
        class="rounded-xl"
        preload="none"
        :poster="posterUrl"
        :controls="true"
      ><source
        :src="webmUrl"
        type="video/webm"
      ><source
        :src="mp4Url"
        type="video/mp4"
      >
      </video>
    </UPageCard>
  </div>
</template>

<script setup>
import posterUrl from '~/assets/image/home.png'
import mp4Url from '~/assets/video/home.mp4'
import webmUrl from '~/assets/video/home.webm'
</script>
