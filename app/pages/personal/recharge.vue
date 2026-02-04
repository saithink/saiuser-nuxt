<script setup lang="ts">
import type { RechargeResponse } from '@/types/user'
import { useUserApi } from '~/api/user'

const userApi = useUserApi()
const amounts = [50, 100, 200, 500, 1000, 2000]
const selectedAmount = ref(100)
const customAmount = ref('')
const isCustom = ref(false)
const paymentMethod = ref('alipay')
const showPayModal = ref(false)
const payOrder = ref<RechargeResponse | null>(null)
const loading = ref(false)

// 计算实际支付金额
const actualAmount = computed(() => {
  if (isCustom.value) {
    const amount = parseFloat(customAmount.value)
    return isNaN(amount) ? 0 : amount
  }
  return selectedAmount.value
})

// 选择预设金额
function selectAmount(amount: number) {
  selectedAmount.value = amount
  isCustom.value = false
  customAmount.value = ''
}

// 选择自定义金额
function selectCustom() {
  isCustom.value = true
}

// 充值
const handleRecharge = async () => {
  if (actualAmount.value <= 0) {
    useToast().add({ title: '充值金额无效', color: 'error' })
    return
  }

  useToast().add({ title: '暂未对接支付', color: 'error' })
}

// 获取积分
const { data: integral } = await userApi.getIntegral()

// 积分明细
const { data: pointsLogs } = await userApi.getPointsLogs({ operate_type: 1, limit: 5 })
</script>

<template>
  <div>
    <div class="space-y-6">
      <!-- Page Header -->
      <div>
        <h1 class="text-xl font-bold text-gray-800 dark:text-white">
          充值中心
        </h1>
        <p class="text-gray-400 text-sm mt-1">
          在线充值账户余额，支持多种支付方式，充值积分比例 1 : 1
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Recharge Form -->
        <div class="md:col-span-2 space-y-6">
          <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
            <!-- Amount Selection -->
            <div class="mb-6">
              <h3 class="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                <UIcon
                  name="i-lucide-coins"
                  class="w-4 h-4 text-amber-400"
                />
                选择充值金额
              </h3>
              <div class="grid grid-cols-3 gap-3">
                <button
                  v-for="amount in amounts"
                  :key="amount"
                  class="flex flex-col items-center justify-center py-4 rounded-xl border transition-all duration-200"
                  :class="!isCustom && selectedAmount === amount
                    ? 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 text-gray-600 dark:text-gray-400'"
                  @click="selectAmount(amount)"
                >
                  <span class="text-lg font-bold">¥{{ amount }}</span>
                </button>
              </div>

              <!-- 自定义金额 -->
              <div class="mt-3">
                <button
                  class="w-full flex items-center justify-center gap-2 py-3 rounded-xl border transition-all duration-200"
                  :class="isCustom
                    ? 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 text-gray-600 dark:text-gray-400'"
                  @click="selectCustom"
                >
                  <UIcon
                    name="i-lucide-pencil"
                    class="w-4 h-4"
                  />
                  <span class="font-medium">自定义金额</span>
                </button>
                <div
                  v-if="isCustom"
                  class="mt-3 flex items-center gap-2"
                >
                  <span class="text-lg font-bold text-gray-500">¥</span>
                  <UInput
                    v-model="customAmount"
                    type="number"
                    placeholder="请输入充值金额"
                    class="flex-1"
                    :min="10"
                  />
                  <span class="text-xs text-gray-400">最低 10 元</span>
                </div>
              </div>
            </div>

            <!-- Payment Method -->
            <div>
              <h3 class="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                <UIcon
                  name="i-lucide-credit-card"
                  class="w-4 h-4 text-emerald-400"
                />
                支付方式
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  class="flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200"
                  :class="paymentMethod === 'alipay'
                    ? 'border-blue-200 bg-blue-50/50 dark:bg-blue-900/20'
                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700'"
                  @click="paymentMethod = 'alipay'"
                >
                  <div class="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30">
                    <UIcon
                      name="i-simple-icons-alipay"
                      class="w-5 h-5 text-[#1677FF]"
                    />
                  </div>
                  <span class="font-medium text-gray-700 dark:text-gray-300">支付宝</span>
                  <UIcon
                    v-if="paymentMethod === 'alipay'"
                    name="i-lucide-check-circle-2"
                    class="w-5 h-5 text-blue-400 ml-auto"
                  />
                </div>
                <div
                  class="flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all duration-200"
                  :class="paymentMethod === 'wechat'
                    ? 'border-emerald-200 bg-emerald-50/50 dark:bg-emerald-900/20'
                    : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700'"
                  @click="paymentMethod = 'wechat'"
                >
                  <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30">
                    <UIcon
                      name="i-simple-icons-wechat"
                      class="w-5 h-5 text-[#07C160]"
                    />
                  </div>
                  <span class="font-medium text-gray-700 dark:text-gray-300">微信支付</span>
                  <UIcon
                    v-if="paymentMethod === 'wechat'"
                    name="i-lucide-check-circle-2"
                    class="w-5 h-5 text-emerald-400 ml-auto"
                  />
                </div>
              </div>
            </div>

            <template #footer>
              <div class="flex items-center justify-between pt-2">
                <div>
                  <p class="text-sm text-gray-400">
                    实付金额
                  </p>
                  <p class="text-2xl font-bold text-blue-500">
                    ¥{{ actualAmount.toFixed(2) }}
                  </p>
                </div>
                <UButton
                  size="lg"
                  color="primary"
                  variant="soft"
                  class="px-8"
                  :loading="loading"
                  @click="handleRecharge"
                >
                  <UIcon
                    name="i-lucide-shield-check"
                    class="w-4 h-4 mr-1"
                  />
                  立即支付
                </UButton>
              </div>
            </template>
          </UCard>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Balance Card -->
          <div class="rounded-xl bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900/50 dark:via-blue-900/30 dark:to-indigo-900/30 border border-gray-100 dark:border-gray-800 p-6">
            <div class="text-center">
              <div class="inline-flex p-3 rounded-xl bg-white/60 dark:bg-gray-800/60 mb-3">
                <UIcon
                  name="i-lucide-wallet"
                  class="w-6 h-6 text-blue-400"
                />
              </div>
              <p class="text-gray-400 text-sm mb-1">
                当前积分
              </p>
              <h2 class="text-3xl font-bold text-gray-700 dark:text-gray-200">
                {{ integral }}
              </h2>
            </div>
          </div>

          <!-- Recent History -->
          <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
            <template #header>
              <div class="flex items-center justify-between">
                <h3 class="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                  <UIcon
                    name="i-lucide-history"
                    class="w-4 h-4 text-gray-400"
                  />
                  最近充值
                </h3>
                <UButton
                  to="/personal/bills"
                  variant="link"
                  color="neutral"
                  size="xs"
                  class="text-gray-400 hover:text-gray-600"
                >
                  全部
                </UButton>
              </div>
            </template>
            <div class="space-y-4">
              <div
                v-for="item in pointsLogs?.data"
                :key="item.id"
                class="flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <div class="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                    <UIcon
                      name="i-lucide-arrow-down-left"
                      class="w-4 h-4 text-emerald-400"
                    />
                  </div>
                  <div>
                    <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {{ item.operate_type == 1 ? '充值' : '消费' }}
                    </p>
                    <p class="text-xs text-gray-400">
                      {{ item.create_time }}
                    </p>
                  </div>
                </div>
                <span class="font-medium text-emerald-500">+{{ item.points_change }}</span>
              </div>
            </div>
          </UCard>

          <!-- Tips -->
          <div class="rounded-xl bg-amber-50/50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 p-4">
            <div class="flex gap-3">
              <UIcon
                name="i-lucide-info"
                class="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5"
              />
              <div>
                <p class="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">
                  温馨提示
                </p>
                <p class="text-xs text-amber-600/70 dark:text-amber-500/70 leading-relaxed">
                  充值成功后，积分将立即到账。如有疑问请联系客服。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <UModal
      v-model:open="showPayModal"
      :dismissible="false"
    >
      <template #content>
        <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
          <template #header>
            <div class="flex items-center justify-between">
              <h3 class="font-bold text-gray-800 dark:text-gray-200">
                扫码支付
              </h3>
              <UButton
                color="neutral"
                variant="ghost"
                icon="i-lucide-x"
                @click="showPayModal = false"
              />
            </div>
          </template>
          <div class="flex flex-col items-center justify-center py-6">
            <p class="text-gray-500 mb-4">
              请使用 {{ paymentMethod === 'alipay' ? '支付宝' : '微信' }} 扫一扫
            </p>
            <div class="p-2 border border-gray-100 rounded-xl mb-4 bg-white">
              <img
                class="w-48 h-48 object-contain"
                :src="'https://api.pwmqr.com/qrcode/create/?url=' + payOrder?.pay_url"
                alt="支付二维码"
              >
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-primary-600">
                ¥ {{ actualAmount.toFixed(2) }}
              </p>
              <p class="text-xs text-gray-400 mt-2">
                订单号：{{ payOrder?.order_no }}
              </p>
              <p class="text-xs text-gray-400">
                过期时间：{{ payOrder?.pay_url_expire }}
              </p>
            </div>
          </div>
        </UCard>
      </template>
    </UModal>
  </div>
</template>
