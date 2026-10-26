// 文章类型
export interface ArticleItem {
  id?: string | number
  title: string
  describe?: string
  create_time: string
  image?: string
  views?: number
  /** 文章正文（Markdown，由后台 API 返回，页面用 MDC 渲染） */
  content?: string
  /** 文章作者（后台录入的作者名） */
  author?: string
  /** 发布者用户名 */
  username?: string
  /** 发布者头像 */
  avatar?: string
  [key: string]: unknown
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

// 站点配置（对应后台 sa_site_info 表，经 /common/index/siteInfo 返回）
export interface SiteInfo {
  id?: number
  site_name?: string
  site_logo?: string
  site_desc?: string
  site_keywords?: string
  site_copyright?: string
  site_record_number?: string
  site_config?: string
  contact?: string
  remark?: string
  [key: string]: unknown
}
