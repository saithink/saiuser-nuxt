<script setup lang="ts">
// 页面数据直接定义
const page = {
  title: '满足各种需求的方案',
  description: '我们的方案旨在满足初学者和专业人士的需求。选择最适合您的方案。',
  seo: {
    title: '价格方案',
    description: '选择最适合您的方案。'
  },
  plans: [
    {
      title: '基础版',
      description: '适合个人用户的基础方案。',
      price: {
        month: '¥99',
        year: '¥999'
      },
      button: {
        label: '立即开始',
        color: 'neutral' as const,
        variant: 'subtle' as const
      },
      features: [
        '1 GB 存储空间',
        '1 个邮箱账户',
        '1 个域名',
        '1 个网站',
        '1 个数据库',
        '1 个 SSL 证书',
        '1 次技术支持'
      ]
    },
    {
      title: '标准版',
      description: '适合小型团队的标准方案。',
      price: {
        month: '¥199',
        year: '¥1999'
      },
      highlight: true,
      scale: true,
      button: {
        label: '立即开始'
      },
      features: [
        '10 GB 存储空间',
        '10 个邮箱账户',
        '10 个域名',
        '10 个网站',
        '10 个数据库',
        '10 个 SSL 证书',
        '10 次技术支持'
      ]
    },
    {
      title: '高级版',
      description: '适合大型团队的高级方案。',
      price: {
        month: '¥299',
        year: '¥2999'
      },
      button: {
        label: '立即开始',
        color: 'neutral' as const,
        variant: 'subtle' as const
      },
      features: [
        '100 GB 存储空间',
        '100 个邮箱账户',
        '100 个域名',
        '100 个网站',
        '100 个数据库',
        '100 个 SSL 证书',
        '无限次技术支持'
      ]
    }
  ],
  logos: {
    title: '值得信赖的合作伙伴',
    icons: [
      'i-simple-icons-amazonaws',
      'i-simple-icons-heroku',
      'i-simple-icons-netlify',
      'i-simple-icons-vercel',
      'i-simple-icons-cloudflare'
    ]
  },
  faq: {
    title: '常见问题',
    description: '以下是用户经常咨询的问题，希望能帮助您解答疑惑。',
    items: [
      {
        label: '这是安全的服务吗？',
        content: '是的，我们采用行业领先的安全措施，包括SSL加密、定期安全审计和数据备份，确保您的数据安全。'
      },
      {
        label: '如何取消订阅？',
        content: '您可以在账户设置中随时取消订阅。取消后，您可以继续使用服务直到当前计费周期结束。'
      },
      {
        label: '免费试用如何运作？',
        content: '我们提供7天免费试用，试用期间您可以体验所有功能。试用结束后，您可以选择付费继续使用或取消。'
      },
      {
        label: '以后可以切换方案吗？',
        content: '当然可以！您可以随时升级或降级您的方案。升级立即生效，降级将在下一个计费周期生效。'
      },
      {
        label: '你们提供退款吗？',
        content: '我们提供30天无理由退款保证。如果您对服务不满意，可以在购买后30天内申请全额退款。'
      },
      {
        label: '你们提供技术支持吗？',
        content: '是的，所有方案都包含技术支持。基础版提供邮件支持，标准版和高级版提供在线客服和优先响应。'
      }
    ]
  }
}

const title = page.seo?.title || page.title
const description = page.seo?.description || page.description

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description
})

const isYearly = ref('0')

const items = ref([
  {
    label: '月付',
    value: '0'
  },
  {
    label: '年付',
    value: '1'
  }
])
</script>

<template>
  <div>
    <UPageHero
      :title="page.title"
      :description="page.description"
    >
      <template #links>
        <UTabs
          v-model="isYearly"
          :items="items"
          color="neutral"
          size="xs"
          class="w-48"
          :ui="{
            list: 'ring ring-accented rounded-full',
            indicator: 'rounded-full',
            trigger: 'w-1/2'
          }"
        />
      </template>
    </UPageHero>

    <UContainer>
      <UPricingPlans scale>
        <UPricingPlan
          v-for="(plan, index) in page.plans"
          :key="index"
          v-bind="plan"
          :price="isYearly === '1' ? plan.price.year : plan.price.month"
          :billing-cycle="isYearly === '1' ? '/年' : '/月'"
        />
      </UPricingPlans>
    </UContainer>

    <UPageSection>
      <UPageLogos>
        <UIcon
          v-for="icon in page.logos.icons"
          :key="icon"
          :name="icon"
          class="w-12 h-12 flex-shrink-0 text-muted"
        />
      </UPageLogos>
    </UPageSection>

    <UPageSection
      :title="page.faq.title"
      :description="page.faq.description"
    >
      <UAccordion
        :items="page.faq.items"
        :unmount-on-hide="false"
        :default-value="['0']"
        type="multiple"
        class="max-w-3xl mx-auto"
        :ui="{
          trigger: 'text-base text-highlighted',
          body: 'text-base text-muted'
        }"
      />
    </UPageSection>
  </div>
</template>
