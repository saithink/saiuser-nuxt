// 从 @iconify-json/simple-icons 中抽取项目实际用到的图标，
// 生成一个精简集合，避免把整个集合（3400+ 图标 / 4.5 MB）打进服务端 bundle。
//
// 该依赖已从 package.json 移除，因此重新生成本文件时需要临时安装：
//   pnpm add -D @iconify-json/simple-icons
//   node scripts/build-icon-collection.mjs
//   pnpm remove @iconify-json/simple-icons
//
// icons/brand-icons.json 本身已提交，日常开发不需要执行本脚本。
// 新增品牌图标时按上面三步走一遍即可。
import { writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const all = require('@iconify-json/simple-icons/icons.json')

const used = [
  'github',
  'gitee',
  // 模板里原本写的是 simple-icons 中并不存在的 nuxtdotjs / amazonaws，
  // 这两个图标一直在静默回退到 Iconify 远程 API（国内通常不可达）。
  // 这里改用集合内真实存在的条目，调用方同步改成 i-simple-icons-nuxt / -amazon。
  'nuxt',
  'amazon',
  'heroku',
  'netlify',
  'vercel',
  'cloudflare',
  'alipay',
  'wechat'
]

const icons = {}
const missing = []
for (const name of used) {
  const icon = all.icons[name]
  if (!icon) {
    missing.push(name)
    continue
  }
  // 每个条目都必须自带 width/height，不能只依赖集合顶层。
  //
  // Nuxt Icon 的 CSS 模式走 @iconify/utils 的 getIconCSS() 单图标路径，
  // 它内部是 { ...defaultIconProps, ...icon }，defaultIconProps 的
  // width/height 是 Iconify 默认的 16。集合顶层的值只有经过
  // getIconsCSS() -> getIconData() -> mergeIconData() 才会合并进来，
  // 单图标路径拿不到集合上下文，icon 又只有 body，覆盖不了 16。
  //
  // simple-icons 画在 24x24 网格上，viewBox 退化成 16 就会只渲染
  // 左上角一块，表现为「图标只显示一半」。详见 icons/brand-icons.json。
  icons[name] = { body: icon.body, width: all.width, height: all.height }
}

if (missing.length) {
  console.error('missing icons:', missing.join(', '))
  process.exit(1)
}

if (!all.width || !all.height) {
  console.error('源集合缺少顶层 width/height，无法保证生成结果带固有尺寸')
  process.exit(1)
}

// 顶层同样保留 width/height：走整集合路径（getIconsCSS）时需要它，
// 属于无害冗余。但注意它并不能替代上面给每个条目写尺寸——
// 顶层只对能拿到集合上下文的调用方生效，见上方说明。
const collection = {
  prefix: 'simple-icons',
  width: all.width,
  height: all.height,
  icons
}

mkdirSync('icons', { recursive: true })
writeFileSync(
  'icons/brand-icons.json',
  JSON.stringify(collection, null, 0) + '\n',
  'utf-8'
)

console.log(`wrote icons/brand-icons.json with ${Object.keys(icons).length} icons`)
for (const n of used) {
  console.log(`  - ${n} (${icons[n].body.length} chars)`)
}
