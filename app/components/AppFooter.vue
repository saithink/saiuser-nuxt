<script setup lang="ts">
const columns = [{
  label: '使用指南',
  children: [{
    label: '帮助中心'
  }, {
    label: '文档',
    to: '/docs',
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

const toast = useToast()

const email = ref('')
const loading = ref(false)

function onSubmit() {
  loading.value = true
  if (!email.value) {
    toast.add({
      title: '订阅失败!',
      description: '请输入邮件地址。',
      color: 'error'
    })
    return
  }

  toast.add({
    title: '订阅成功!',
    description: '您已成功订阅项目最新信息。',
    color: 'success'
  })
}
</script>

<template>
  <USeparator
    icon="i-simple-icons-nuxtdotjs"
    class="h-px"
  />

  <UFooter :ui="{ top: 'border-b border-default' }">
    <template #top>
      <UContainer>
        <UFooterColumns :columns="columns">
          <template #right>
            <form @submit.prevent="onSubmit">
              <UFormField
                name="email"
                label="订阅项目最新信息"
                size="lg"
              >
                <UInput
                  v-model="email"
                  type="email"
                  class="w-full"
                  placeholder="输入邮件地址"
                >
                  <template #trailing>
                    <UButton
                      type="submit"
                      size="xs"
                      color="neutral"
                      label="订阅"
                    />
                  </template>
                </UInput>
              </UFormField>
            </form>
          </template>
        </UFooterColumns>
      </UContainer>
    </template>

    <template #left>
      <p class="text-muted text-sm">
        Copyright © 2020-{{ new Date().getFullYear() }}. All rights reserved.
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
