<script setup lang="ts">
import { useUserApi } from '~/api/user'
import type { PointsLog } from '~/types/user'

useHead({
  title: '我的账单'
})

const userApi = useUserApi()

// 表格列定义
const columns = [{
  accessorKey: 'create_time',
  header: '时间'
}, {
  accessorKey: 'operate_type',
  header: '类型'
}, {
  accessorKey: 'operate_desc',
  header: '交易内容'
}, {
  accessorKey: 'points_change',
  header: '积分变化'
}, {
  accessorKey: 'points_after',
  header: '余额'
}]

// 数据状态
const logs = ref<PointsLog[]>([])
const loading = ref(false)
const page = ref(1)
const perPage = ref(10)
const total = ref(0)

// 筛选条件
const operateType = ref('all')
const typeOptions = [
  { label: '全部', value: 'all' },
  { label: '充值', value: '1' },
  { label: '消费', value: '2' }
]
const startDate = ref('')
const endDate = ref('')
const orderNo = ref('')

// 获取积分日志
async function fetchLogs() {
  loading.value = true
  try {
    const params: Record<string, unknown> = { page: page.value, limit: perPage.value }
    if (operateType.value && operateType.value !== 'all') {
      params.operate_type = operateType.value
    }
    if (startDate.value && endDate.value) {
      params['create_time[]'] = [startDate.value, endDate.value]
    }
    if (orderNo.value) {
      params.order_no = orderNo.value
    }
    const res = await userApi.getPointsLogs(params)
    if (res.code === 200 && res.data) {
      const pageData = res.data
      logs.value = pageData.data || []
      total.value = pageData.total || 0
      page.value = pageData.current_page || 1
    }
  } catch (error) {
    console.error('获取积分记录失败:', error)
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchLogs()
})

// 监听页码变化
watch(page, () => {
  fetchLogs()
})

// 筛选类型变化
function handleTypeChange() {
  page.value = 1
  fetchLogs()
}

// 时间筛选变化
function handleDateChange() {
  // 只有开始日期和结束日期都选择后才搜索
  if (startDate.value && endDate.value) {
    page.value = 1
    fetchLogs()
  }
}

// 订单号搜索
function handleOrderSearch() {
  page.value = 1
  fetchLogs()
}

// 获取操作类型文本和颜色
function getOperateType(type: number) {
  const types: Record<number, { text: string, color: string }> = {
    1: { text: '充值', color: 'success' },
    2: { text: '消费', color: 'warning' }
  }
  return types[type] || { text: '其他', color: 'neutral' }
}

// 获取积分变化样式
function getPointsClass(points: number) {
  return points > 0 ? 'text-emerald-500' : 'text-red-500'
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          我的账单
        </h1>
        <p class="text-gray-500 dark:text-gray-400 mt-1">
          查看您的每一笔消费和充值记录
        </p>
      </div>
      <div class="flex gap-2">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-refresh-cw"
          :loading="loading"
          @click="fetchLogs"
        >
          刷新
        </UButton>
      </div>
    </div>

    <UCard class="ring-1 ring-gray-100 dark:ring-gray-800">
      <!-- Filter Mockup -->
      <div class="flex gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
        <USelect
          v-model="operateType"
          placeholder="交易类型"
          :items="typeOptions"
          value-key="value"
          class="w-32"
          @update:model-value="handleTypeChange"
        />
        <UInput
          v-model="startDate"
          type="date"
          placeholder="开始日期"
          class="w-40"
          @change="handleDateChange"
        />
        <span class="text-gray-400 self-center">至</span>
        <UInput
          v-model="endDate"
          type="date"
          placeholder="结束日期"
          class="w-40"
          @change="handleDateChange"
        />
        <div class="flex-1" />
        <UInput
          v-model="orderNo"
          icon="i-lucide-search"
          placeholder="搜索订单号..."
          @keyup.enter="handleOrderSearch"
        >
          <template v-if="orderNo" #trailing>
            <UButton
              color="neutral"
              variant="link"
              size="sm"
              icon="i-lucide-x"
              :padded="false"
              @click="orderNo = ''; handleOrderSearch()"
            />
          </template>
        </UInput>
      </div>

      <div
        v-if="loading"
        class="flex items-center justify-center py-12"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="w-6 h-6 text-gray-400 animate-spin"
        />
        <span class="ml-2 text-gray-500">加载中...</span>
      </div>

      <template v-else-if="logs.length > 0">
        <UTable
          :data="logs"
          :columns="columns"
        >
          <template #create_time-cell="{ row }">
            <div class="flex items-center gap-2">
              <UIcon
                name="i-lucide-clock"
                class="w-4 h-4 text-gray-400"
              />
              <span class="text-sm">{{ row.original.create_time || '-' }}</span>
            </div>
          </template>

          <template #operate_type-cell="{ row }">
            <UBadge
              :color="getOperateType(row.original.operate_type).color as any"
              variant="subtle"
            >
              {{ getOperateType(row.original.operate_type).text }}
            </UBadge>
          </template>

          <template #operate_desc-cell="{ row }">
            <span class="text-sm text-gray-700 dark:text-gray-300">
              {{ row.original.operate_desc || '-' }}
            </span>
          </template>

          <template #points_change-cell="{ row }">
            <span
              class="font-mono font-medium"
              :class="getPointsClass(row.original.points_change)"
            >
              {{ row.original.points_change > 0 ? '+' : '' }}{{ row.original.points_change }}
            </span>
          </template>

          <template #points_after-cell="{ row }">
            <span class="font-mono text-sm text-gray-600 dark:text-gray-400">
              {{ row.original.points_after }}
            </span>
          </template>
        </UTable>

        <div
          v-if="total > perPage"
          class="flex justify-end mt-4 pt-4 border-t border-gray-100 dark:border-gray-800"
        >
          <UPagination
            v-model:page="page"
            :total="total"
            :items-per-page="perPage"
          />
        </div>
      </template>

      <!-- Empty State -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-12 text-center"
      >
        <div class="p-4 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
          <UIcon
            name="i-lucide-receipt"
            class="w-8 h-8 text-gray-400"
          />
        </div>
        <h3 class="text-gray-700 dark:text-gray-300 font-medium mb-1">
          暂无账单记录
        </h3>
        <p class="text-sm text-gray-500">
          您的积分交易记录将显示在这里
        </p>
      </div>
    </UCard>
  </div>
</template>
