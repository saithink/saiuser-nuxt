// 文章类型
export interface ArticleItem {
  id?: string | number
  title: string
  describe?: string
  create_time: string
  image?: string
  views?: number
  [key: string]: string
}

// 文章Banner
export interface ArticleBanner {
  id?: string | number
  banner_type?: number
  is_href?: number
  title: string
  remark?: string
  create_time: string
  url?: string
  image?: string
  [key: string]: unknown
}

// 文章分类
export interface CategoryItem {
  id?: string | number
  category_name?: string
  [key: string]: unknown
}

// 上下文章类型
export interface SurroundArticleItem {
  prev: ArticleItem | undefined
  next: ArticleItem | undefined
}
