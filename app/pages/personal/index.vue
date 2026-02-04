<script setup lang="ts">
import { useUserApi } from '@/api/user'
import type { PointsLog } from '@/types/user'

const userApi = useUserApi()
const { user } = useUser()

// 统计数据
const statsData = ref({
  points_balance: 0,
  order_count: 0,
  cost_points: 0
})
const statsLoading = ref(false)

// 最近账单记录
const recentBills = ref<PointsLog[]>([])
const billsLoading = ref(false)

// 获取统计数据
async function fetchStats() {
  statsLoading.value = true
  try {
    const res = await userApi.getIntegral()
    if (res.code === 200 && res.data) {
      statsData.value.points_balance = Number(res.data)
    }
  } catch (error) {
    console.error('获取统计失败:', error)
  } finally {
    statsLoading.value = false
  }
}

// 获取最近5条账单
async function fetchRecentBills() {
  billsLoading.value = true
  try {
    const res = await userApi.getPointsLogs({ page: 1, limit: 5 })
    if (res.code === 200 && res.data) {
      recentBills.value = res.data.data || []
    }
  } catch (error) {
    console.error('获取账单失败:', error)
  } finally {
    billsLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
  fetchRecentBills()
})

// 获取操作类型配置
function getOperateStyle(type: number) {
  const styles: Record<number, { icon: string, color: string, iconColor: string }> = {
    1: { icon: 'i-lucide-wallet', color: 'bg-emerald-50 dark:bg-emerald-900/20', iconColor: 'text-emerald-400' },
    2: { icon: 'i-lucide-shopping-cart', color: 'bg-amber-50 dark:bg-amber-900/20', iconColor: 'text-amber-400' }
  }
  return styles[type] || { icon: 'i-lucide-circle', color: 'bg-gray-100 dark:bg-gray-800/50', iconColor: 'text-gray-400' }
}

// 统计卡片配置
const stats = computed(() => [{
  label: '已购应用',
  value: statsData.value.order_count,
  icon: 'i-lucide-package',
  bgColor: 'bg-blue-50 dark:bg-blue-950/20',
  iconColor: 'text-blue-400'
}, {
  label: '账户余额',
  value: statsData.value.points_balance,
  icon: 'i-lucide-wallet',
  bgColor: 'bg-emerald-50 dark:bg-emerald-950/20',
  iconColor: 'text-emerald-400'
}, {
  label: '消费总计',
  value: statsData.value.cost_points,
  icon: 'i-lucide-trending-up',
  bgColor: 'bg-amber-50 dark:bg-amber-950/20',
  iconColor: 'text-amber-400'
}])

const shortcuts = [
  { label: '我的应用', icon: 'i-lucide-package', to: '/personal/apps', bgColor: 'bg-blue-50 dark:bg-blue-900/20', iconColor: 'text-blue-400', desc: '管理已购应用' },
  { label: '充值中心', icon: 'i-lucide-credit-card', to: '/personal/recharge', bgColor: 'bg-emerald-50 dark:bg-emerald-900/20', iconColor: 'text-emerald-400', desc: '账户余额充值' },
  { label: '账单记录', icon: 'i-lucide-receipt', to: '/personal/bills', bgColor: 'bg-amber-50 dark:bg-amber-900/20', iconColor: 'text-amber-400', desc: '查看消费明细' },
  { label: '个人设置', icon: 'i-lucide-settings', to: '/personal/settings', bgColor: 'bg-gray-100 dark:bg-gray-800/50', iconColor: 'text-gray-400', desc: '账号安全设置' }
]
</script>

<template>
  <div class="space-y-6">
    <!-- Welcome Banner - 淡雅风格 -->
    <div class="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900/50 dark:via-blue-900/30 dark:to-indigo-900/30 border border-gray-100 dark:border-gray-800 p-6 md:p-8">
      <!-- 装饰圆形 -->
      <div class="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-blue-100/50 dark:bg-blue-800/20" />
      <div class="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-indigo-100/50 dark:bg-indigo-800/20" />

      <div class="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-2">
            <span class="text-gray-500 dark:text-gray-400 text-sm">👋 您好</span>
          </div>
          <h1 class="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white mb-2">
            欢迎回来, {{ user?.nickname || user?.username }}
          </h1>
          <p class="text-gray-500 dark:text-gray-400 text-sm md:text-base max-w-md">
            这里是您的个人中心，您可以管理应用、查看账单以及设置账户信息。
          </p>
        </div>
        <div class="flex gap-3">
          <UButton
            to="/personal/recharge"
            color="primary"
            variant="soft"
            icon="i-lucide-plus"
          >
            立即充值
          </UButton>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-store"
          >
            应用市场
          </UButton>
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <UCard
        v-for="(stat, index) in stats"
        :key="index"
        class="group ring-1 ring-gray-100 dark:ring-gray-800 hover:shadow-md transition-all duration-300"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-400 font-medium">
              {{ stat.label }}
            </p>
            <p class="text-2xl font-bold mt-1 text-gray-700 dark:text-gray-200">
              {{ stat.value }}
            </p>
          </div>
          <div :class="[stat.bgColor, 'p-3 flex items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105']">
            <UIcon
              :name="stat.icon"
              :class="[stat.iconColor, 'w-5 h-5']"
            />
          </div>
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <!-- Shortcuts -->
      <div class="lg:col-span-3 space-y-4">
        <h2 class="text-base font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <UIcon
            name="i-lucide-zap"
            class="w-4 h-4 text-amber-400"
          />
          快捷入口
        </h2>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <NuxtLink
            v-for="shortcut in shortcuts"
            :key="shortcut.to"
            :to="shortcut.to"
            class="group rounded-xl bg-white dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 p-4 hover:shadow-md hover:border-gray-200 dark:hover:border-gray-700 transition-all duration-200"
          >
            <div class="flex flex-col items-center text-center gap-2.5">
              <div :class="[shortcut.bgColor, 'p-2.5 flex items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105']">
                <UIcon
                  :name="shortcut.icon"
                  :class="[shortcut.iconColor, 'w-5 h-5']"
                />
              </div>
              <div>
                <span class="font-medium text-gray-700 dark:text-gray-200 text-sm block">{{ shortcut.label }}</span>
                <span class="text-xs text-gray-400 mt-0.5 block">{{ shortcut.desc }}</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="lg:col-span-2 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <UIcon
              name="i-lucide-activity"
              class="w-4 h-4 text-blue-400"
            />
            最近动态
          </h2>
        </div>

        <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
          <!-- Loading -->
          <div
            v-if="billsLoading"
            class="flex items-center justify-center py-6"
          >
            <UIcon
              name="i-lucide-loader-2"
              class="w-5 h-5 text-gray-400 animate-spin"
            />
            <span class="ml-2 text-sm text-gray-500">加载中...</span>
          </div>

          <!-- Bills List -->
          <div
            v-else-if="recentBills.length > 0"
            class="space-y-3"
          >
            <NuxtLink
              v-for="bill in recentBills"
              :key="bill.id"
              to="/personal/bills"
              class="flex gap-3 group cursor-pointer py-1"
            >
              <div :class="[getOperateStyle(bill.operate_type).color, 'p-2 rounded-lg flex-shrink-0']">
                <UIcon
                  :name="getOperateStyle(bill.operate_type).icon"
                  :class="[getOperateStyle(bill.operate_type).iconColor, 'w-4 h-4']"
                />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm text-gray-600 dark:text-gray-300 truncate group-hover:text-blue-500 transition-colors">
                  {{ bill.operate_desc }}
                </p>
                <p class="text-xs text-gray-400 mt-0.5">
                  {{ bill.create_time }}
                </p>
              </div>
            </NuxtLink>
          </div>

          <!-- Empty -->
          <div
            v-else
            class="text-center py-6 text-gray-400 text-sm"
          >
            暂无账单记录
          </div>
        </UCard>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="rounded-xl bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/30 dark:to-slate-900/30 border border-gray-100 dark:border-gray-800 p-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/20">
            <UIcon
              name="i-lucide-sparkles"
              class="w-5 h-5 text-indigo-400"
            />
          </div>
          <div>
            <h3 class="font-semibold text-gray-700 dark:text-gray-200">
              探索更多应用
            </h3>
            <p class="text-sm text-gray-400">
              在应用市场发现更多优质应用
            </p>
          </div>
        </div>
        <UButton
          color="primary"
          variant="soft"
          trailing-icon="i-lucide-arrow-right"
        >
          浏览应用市场
        </UButton>
      </div>
    </div>
  </div>
</template>
