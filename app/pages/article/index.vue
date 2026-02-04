<script setup lang="ts">
import type { ArticleItem } from '~/types/cms'
import { useCmsApi } from '~/api/cms'

// 从URL获取页码参数
const route = useRoute()
const router = useRouter()

// 从API获取文章列表
const cmsApi = useCmsApi()
const page = computed({
  get: () => Number(route.query.page) || 1,
  set: (val) => {
    router.push({ query: { ...route.query, page: val } })
  }
})
const limit = ref(9)
const category_id = computed(() => String(route.query.category_id || ''))

// 使用 useAsyncData 并传递原始值，通过 watch 监听变化
const { data: postsData } = await useAsyncData(
  () => cmsApi.getArticles({ page: page.value, limit: limit.value, category_id: category_id.value }),
  { watch: [page, category_id] }
)
const { data: bannerData } = await cmsApi.getBanner()
const { data: categoriesData } = await cmsApi.getCategories()
const { data: hotArticles } = await cmsApi.getHotArticles()

// 计算文章列表
const postList = computed<ArticleItem[]>(() => {
  return postsData.value?.data?.data || []
})

// SEO 配置
useSeoMeta({
  title: '新闻中心',
  ogTitle: '新闻中心',
  description: '发现最新的技术文章、教程和行业动态',
  ogDescription: '发现最新的技术文章、教程和行业动态'
})

// 分类筛选 - 从URL获取分类ID
const selectedCategory = computed({
  get: () => String(route.query.category_id || 'all'),
  set: (val) => {
    const query: Record<string, string | number> = { page: 1 } // 切换分类时重置页码
    if (val !== 'all') {
      query.category_id = val as string
    }
    navigateTo({ query })
  }
})
const categories = computed(() => {
  const cats = []
  cats.push({ category_name: '全部', id: 'all', icon: 'i-lucide-layout-grid' })
  if (categoriesData) {
    categoriesData.forEach((category) => {
      cats.push({ category_name: category.category_name, id: category.id })
    })
  }
  return cats
})

// 翻页跳转
const onPageChange = (newPage: number) => {
  navigateTo({ query: { ...route.query, page: newPage } })
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <UContainer class="py-8 md:py-12">
      <!-- Banner Carousel -->
      <ArticleBanner
        :posts="bannerData || []"
        class="mb-8"
      />

      <!-- Category Filter -->
      <ArticleCategoryFilter
        v-model="selectedCategory"
        :categories="categories"
        class="mb-6"
      />

      <!-- Main Content -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- Articles Grid -->
        <div class="lg:col-span-3">
          <div
            v-if="postList.length > 0"
            class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            <ArticleCard
              v-for="(post, index) in postList"
              :key="post.id"
              :post="post"
              :featured="index === 0 && selectedCategory === 'all'"
            />
          </div>

          <!-- Empty State -->
          <div
            v-else
            class="text-center py-16"
          >
            <div class="p-4 rounded-full bg-gray-100 dark:bg-gray-800 w-fit mx-auto mb-4">
              <UIcon
                name="i-lucide-file-search"
                class="w-8 h-8 text-gray-400"
              />
            </div>
            <h3 class="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
              暂无文章
            </h3>
            <p class="text-gray-500">
              该分类下还没有文章，请选择其他分类
            </p>
          </div>

          <!-- Pagination -->
          <div
            v-if="postsData?.data?.total && postsData.data.total > limit"
            class="flex justify-center mt-10"
          >
            <UPagination
              v-model:page="page"
              :total="postsData.data.total"
              :items-per-page="postsData.data.per_page"
              @to="onPageChange"
            />
          </div>
        </div>

        <!-- Sidebar -->
        <div class="lg:col-span-1">
          <div class="sticky top-24">
            <ArticleSidebar
              :popular-posts="hotArticles || []"
            />
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
