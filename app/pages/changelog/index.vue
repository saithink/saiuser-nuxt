<script setup lang="ts">
useSeoMeta({
  title: '更新日志',
  description: 'SaiUser 更新日志'
})
</script>

<template>
  <UContainer>
    <UPageHeader
      title="更新日志"
      description="SaiUser 更新日志"
      class="py-[50px]"
    />

    <UPageBody>
      <UChangelogVersions>
        <UChangelogVersion
          title="SaiUser 6.x"
          description="SaiUser v6.x 正式发布"
          date="2026-02-04"
          image="https://nuxt.com/assets/blog/nuxt-ui-v3.png"
        />
      </UChangelogVersions>
    </UPageBody>
  </UContainer>
</template>
