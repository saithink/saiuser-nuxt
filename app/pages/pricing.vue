<script setup lang="ts">
import { useAuthApi } from '~/api/auth'
import { useUserApi } from '~/api/user'

useSeoMeta({
  title: '服务方案兑换 - 满足各种需求',
  description: '使用您的账户积分自由兑换所需服务方案。'
})

interface ServiceProduct {
  id: number
  name: string
  title?: string
  points: number
  original_price?: string
  features?: string
  is_highlight?: number
  badge?: string
  button_text?: string
  sort?: number
  status?: number
}

const toast = useToast()
const authApi = useAuthApi()
const userApi = useUserApi()
const { user, isLoggedIn, fetchUserInfo, getToken } = useUser()

// 响应式产品列表
const products = ref<ServiceProduct[]>([])
const loading = ref(true)

// 当前选中的产品 ID
const selectedProductId = ref<number | null>(null)

// 兑换弹窗及操作状态
const confirmOpen = ref(false)
const selectedPlan = ref<ServiceProduct | null>(null)
const exchanging = ref(false)
const latestPoints = ref<number | null>(null)

// 实时刷新积分
async function refreshPoints() {
  if (!getToken()) return
  try {
    const res = await userApi.getIntegral()
    if (res?.code === 200 && res.data !== undefined) {
      latestPoints.value = Number(res.data)
    }
  } catch {
    // 忽略异常
  }
}

watch(
  () => user.value?.points_balance,
  (val) => {
    if (val !== undefined && val !== null) {
      latestPoints.value = Number(val)
    }
  }
)

const userPoints = computed(() => {
  if (latestPoints.value !== null) {
    return latestPoints.value
  }
  return Number(user.value?.points_balance ?? 0)
})

const isPointsEnough = computed(() => {
  if (!selectedPlan.value) return false
  return userPoints.value >= Number(selectedPlan.value.points)
})

// 加载后台服务产品
async function loadProducts() {
  loading.value = true
  try {
    const res = await authApi.getProducts()
    if (res?.code === 200 && Array.isArray(res.data)) {
      products.value = res.data
      // 初始化默认选中的产品
      if (products.value.length > 0 && selectedProductId.value === null) {
        const highlightItem = products.value.find(p => p.is_highlight === 1)
        const defaultItem = highlightItem || products.value[0]
        if (defaultItem) {
          selectedProductId.value = defaultItem.id
          selectedPlan.value = defaultItem
        }
      }
    }
  } catch {
    // 接口异常处理
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadProducts()
  if (getToken()) {
    await fetchUserInfo()
    await refreshPoints()
  }
})

// 点击卡片切换选中服务
function handleCardClick(item: ServiceProduct) {
  selectedProductId.value = item.id
  selectedPlan.value = item
}

// 构造 UPricingPlan 需要的数据格式
const plans = computed(() => {
  return products.value.map((item) => {
    const featuresList = typeof item.features === 'string'
      ? item.features.split('\n').map((s: string) => s.trim()).filter(Boolean)
      : []

    const isSelected = selectedProductId.value === item.id

    return {
      item,
      props: {
        id: item.id,
        title: item.name,
        description: item.title,
        price: `${item.points}`,
        billingCycle: '积分',
        discount: item.original_price || undefined,
        badge: item.badge || (item.is_highlight === 1 ? '推荐' : undefined),
        highlight: isSelected,
        scale: isSelected,
        class: [
          'cursor-pointer transition-all duration-300 select-none',
          isSelected
            ? 'ring-2 ring-primary-500 shadow-xl'
            : 'hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md'
        ],
        features: featuresList,
        button: {
          label: item.button_text || '立即兑换',
          color: isSelected ? ('primary' as const) : ('neutral' as const),
          variant: isSelected ? ('solid' as const) : ('subtle' as const),
          onClick: () => handleSelectPlan(item)
        }
      }
    }
  })
})

async function handleSelectPlan(plan: ServiceProduct) {
  selectedProductId.value = plan.id
  selectedPlan.value = plan
  if (!isLoggedIn.value && !getToken()) {
    toast.add({
      title: '请先登录',
      description: '登录后即可使用积分兑换服务产品',
      color: 'warning'
    })
    navigateTo('/login?redirect=/pricing')
    return
  }
  confirmOpen.value = true
  await refreshPoints()
}

async function handleConfirmExchange() {
  if (!selectedPlan.value) return
  if (!isPointsEnough.value) {
    toast.add({
      title: '积分不足',
      description: `当前拥有 ${userPoints.value} 积分，兑换需要 ${selectedPlan.value.points} 积分`,
      color: 'error'
    })
    return
  }

  exchanging.value = true
  try {
    const res = await userApi.exchangeProduct(selectedPlan.value.id)
    if (res?.code === 200) {
      toast.add({
        title: '兑换成功！',
        description: `已成功兑换【${selectedPlan.value.name}】，订单号：${res.data?.order_no || ''}`,
        color: 'success'
      })
      confirmOpen.value = false
      await fetchUserInfo()
      await refreshPoints()
    } else {
      toast.add({
        title: '兑换失败',
        description: res?.message || '请稍后重试',
        color: 'error'
      })
    }
  } catch (err: unknown) {
    toast.add({
      title: '兑换失败',
      description: err instanceof Error ? err.message : '网络异常，请稍后重试',
      color: 'error'
    })
  } finally {
    exchanging.value = false
  }
}

// 静态合作伙伴及 FAQ 配置
const logos = {
  title: '值得信赖的合作伙伴',
  icons: [
    'i-simple-icons-amazon',
    'i-simple-icons-heroku',
    'i-simple-icons-netlify',
    'i-simple-icons-vercel',
    'i-simple-icons-cloudflare'
  ]
}

const faq = {
  title: '常见问题',
  description: '以下是关于积分兑换方案经常咨询的问题，希望能帮助您解答疑惑。',
  items: [
    {
      label: '兑换后服务立即生效吗？',
      content: '是的，兑换成功后系统将自动生成兑换订单并扣减积分，服务权益即刻绑定至您的账号。'
    },
    {
      label: '积分可以通过什么途径获得？',
      content: '您可以通过每日签到、完成系统任务或联系管理员在后台充值获得积分。'
    },
    {
      label: '兑换的服务产品支持退回吗？',
      content: '积分兑换成功后原则上不可退换。如有疑问，请及时联系在线客服或管理员协助处理。'
    },
    {
      label: '可以在哪里查看我的兑换记录？',
      content: '您可以在「个人中心」-「积分明细」查看每次兑换的积分消耗明细及关联订单。'
    }
  ]
}
</script>

<template>
  <div>
    <!-- 头部横幅 -->
    <UPageHero
      title="积分兑换服务方案"
      description="使用您的账户积分自由兑换所需服务方案。由管理后台统一配置与维护，尊享权益即刻生效。"
    >
      <template #links>
        <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50/80 dark:bg-gray-900/80 backdrop-blur-sm">
          <UIcon
            name="i-lucide-coins"
            class="w-5 h-5 text-amber-500"
          />
          <template v-if="isLoggedIn">
            <span class="text-sm text-muted">当前可用积分：</span>
            <span class="text-sm font-bold text-primary">{{ userPoints }}</span>
          </template>
          <template v-else>
            <ULink
              to="/login?redirect=/pricing"
              class="text-sm text-primary font-medium hover:underline"
            >
              登录账号查看可用积分
            </ULink>
          </template>
        </div>
      </template>
    </UPageHero>

    <!-- 服务产品卡片展示 -->
    <UContainer>
      <div
        v-if="loading"
        class="py-16 text-center"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="w-8 h-8 mx-auto text-primary animate-spin"
        />
        <p class="mt-3 text-sm text-muted">
          正在加载方案列表...
        </p>
      </div>
      <UPricingPlans
        v-else
        scale
      >
        <UPricingPlan
          v-for="plan in plans"
          :key="plan.props.id"
          v-bind="plan.props"
          @click="handleCardClick(plan.item)"
        />
      </UPricingPlans>
    </UContainer>

    <!-- 合作伙伴图标 -->
    <UPageSection>
      <UPageLogos>
        <UIcon
          v-for="icon in logos.icons"
          :key="icon"
          :name="icon"
          class="w-12 h-12 flex-shrink-0 text-muted"
        />
      </UPageLogos>
    </UPageSection>

    <!-- 常见问题 -->
    <UPageSection
      :title="faq.title"
      :description="faq.description"
    >
      <UAccordion
        :items="faq.items"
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

    <!-- 兑换确认弹窗 -->
    <UModal
      v-model:open="confirmOpen"
      title="确认积分兑换"
      :description="`兑换方案：${selectedPlan?.name || ''}`"
    >
      <template #body>
        <div class="space-y-3 py-1">
          <div class="flex justify-between items-center text-sm py-1.5 border-b border-gray-100 dark:border-gray-800">
            <span class="text-muted">兑换产品</span>
            <span class="font-medium text-highlighted">{{ selectedPlan?.name }}</span>
          </div>
          <div class="flex justify-between items-center text-sm py-1.5 border-b border-gray-100 dark:border-gray-800">
            <span class="text-muted">消耗积分</span>
            <span class="font-bold text-base text-primary">{{ selectedPlan?.points }} 积分</span>
          </div>
          <div class="flex justify-between items-center text-sm py-1.5 border-b border-gray-100 dark:border-gray-800">
            <span class="text-muted">当前可用积分</span>
            <span class="font-medium">{{ userPoints }} 积分</span>
          </div>
          <div class="flex justify-between items-center text-sm py-1.5">
            <span class="text-muted">兑换后预计剩余</span>
            <span :class="isPointsEnough ? 'font-medium text-emerald-600 dark:text-emerald-400' : 'font-medium text-red-500'">
              {{ isPointsEnough ? (userPoints - Number(selectedPlan?.points || 0)) + ' 积分' : '积分不足' }}
            </span>
          </div>

          <p
            v-if="!isPointsEnough"
            class="text-xs text-red-500 pt-2"
          >
            * 您的可用积分不足，请先前往充值或获取更多积分。
          </p>
          <p
            v-else
            class="text-xs text-muted pt-2"
          >
            * 确认兑换后将自动扣除相应积分，并立即生成兑换订单。
          </p>
        </div>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2 w-full">
          <UButton
            color="neutral"
            variant="ghost"
            label="取消"
            @click="confirmOpen = false"
          />
          <UButton
            color="primary"
            :disabled="!isPointsEnough"
            :loading="exchanging"
            label="确认兑换"
            @click="handleConfirmExchange"
          />
        </div>
      </template>
    </UModal>
  </div>
</template>
