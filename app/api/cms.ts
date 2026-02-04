import type { ApiPage } from '~/types'
import type { ArticleBanner, ArticleItem, CategoryItem, SurroundArticleItem } from '~/types/cms'

/**
 * 文章管理模块
 */
export function useCmsApi() {
  const api = useApi()

  /**
   * 获取文章Banner
   */
  async function getBanner() {
    return api.get<ArticleBanner[]>('/cms/article/banner')
  }

  /**
   * 获取所有分类
   */
  async function getCategories() {
    return api.get<CategoryItem[]>('/cms/article/category')
  }

  /**
   * 获取所有文章列表
   */
  async function getArticles(params?: Record<string, unknown>) {
    return api.get<ApiPage<ArticleItem>>('/cms/article/articles', { query: params })
  }

  /**
   * 获取热门文章列表
   */
  async function getHotArticles() {
    return api.get<ArticleItem[]>('/cms/article/hotArticles')
  }

  /**
   * 获取随机文章列表
   */
  async function getRandom(limit: number) {
    return api.get<ArticleItem[]>('/cms/article/randomArticles?limit=' + limit)
  }

  /**
   * 获取单篇文章
   * @param id 文章ID
   */
  async function getArticle(id: number) {
    return api.get<ArticleItem>(`/cms/article/article?id=${id}`)
  }

  /**
   * 获取上下篇文章
   * @param id 文章ID
   */
  async function getSurround(id: number) {
    return api.get<SurroundArticleItem>(`/cms/article/articleAround?id=${id}`)
  }

  /**
   * 文章访问
   */
  async function readArticle(id: number) {
    return api.post(`/cms/article/readArticle?id=${id}`)
  }

  return {
    getBanner,
    getArticles,
    getHotArticles,
    getRandom,
    getArticle,
    getSurround,
    getCategories,
    readArticle
  }
}
