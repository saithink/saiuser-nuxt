<script setup lang="ts">
import elementPlus from '~/assets/image/element-plus.png'
import webman from '~/assets/image/webman.png'

// 页面数据直接定义
const page = {
  highlight: 'SaiAdmin',
  title: '快速构建网站系统',
  description: '使用Vue3 强大的前端框架、Webman高效率的后端框架，构建快速、美观、稳定的管理后台。',
  seo: {
    title: 'SaiAdmin,Webman,Element Plus,webman前后端分离',
    description: 'SaiAdmin是一个基于Vue3 + Webman的中后台管理系统框架，后端基于webman框架，前端基于Element Plus组件库。'
  },
  hero: {
    links: [
      {
        label: '开始使用',
        icon: 'i-lucide-arrow-right',
        trailing: true,
        to: '/signup',
        size: 'xl' as const
      },
      {
        label: '开源地址',
        icon: 'i-simple-icons-github',
        size: 'xl' as const,
        color: 'neutral' as const,
        variant: 'subtle' as const,
        to: 'https://github.com/saithink/saiadmin',
        target: '_blank'
      }
    ]
  },
  sections: [
    {
      title: 'ElementPlus组件提供支持',
      description: '使用Element Plus组件库，构建快速、美观、稳定的管理后台。',
      id: 'features',
      orientation: 'horizontal' as const,
      image: elementPlus,
      features: [
        {
          name: '100+ UI Components',
          description: 'ElementPlus 组件库为您提供强大支持，覆盖 80% 的常用组件。',
          icon: 'i-lucide-package'
        },
        {
          name: 'Authentication Ready',
          description: 'Tailwind CSS 原子化设计，灵活高效，快速构建精美界面。',
          icon: 'i-lucide-shield'
        },
        {
          name: 'TypeScript First',
          description: 'TypeScript 支持，智能提示，类型安全，代码更健壮。',
          icon: 'i-lucide-code-2'
        }
      ]
    },
    {
      title: 'Webman框架提供支持',
      description: '基于Workerman构建的高性能服务框架，集成了HTTP、WebSocket、TCP、UDP等多种模块。',
      orientation: 'horizontal' as const,
      reverse: true,
      image: webman,
      features: [
        {
          name: 'Edge Performance',
          description: '常驻内存、协程、连接池等先进技术，Webman不仅突破了传统PHP的性能瓶颈，还极大地扩展了其应用场景.',
          icon: 'i-lucide-zap'
        },
        {
          name: 'Dark Mode Ready',
          description: '提供了强大的插件机制，使开发者能够快速集成和复用其他开发者开发的功能模块。无论是构建网站、开发HTTP接口、实现即时通讯、搭建物联网系统，还是开发游戏、TCP/UDP服务、Unix Socket服务等，Webman都能轻松应对，展现出卓越的性能和灵活性。',
          icon: 'i-lucide-moon'
        }
      ]
    }
  ],
  features: {
    title: '功能特性',
    description: '专注于 用户体验 、 视觉设计 、 开发效率 、高性能 的企业级中后台解决方案。',
    items: [
      {
        title: '美学的设计体系',
        description: '基于 ElementPlus 设计规范，进行了视觉上的精心优化，提供更美观、更实用的前端界面。',
        icon: 'i-lucide-palette'
      },
      {
        title: '技术栈领先',
        description: '使用 Vue3、TypeScript、Vite、Tailwind CSS 等最新技术栈，提供更美观、更实用的前端界面。',
        icon: 'i-lucide-codepen'
      },
      {
        title: '高效开发体验',
        description: '集成代码生成功能， 一键自动生成前后端文件到项目中，自动生成菜单，无需编码即可实现CRUD功能。',
        icon: 'i-lucide-terminal'
      },
      {
        title: '插件市场生态',
        description: '插件市场提供了开发过程中常见的功能模块，可以快速集成和复用其他开发者开发的功能模块。',
        icon: 'i-lucide-store'
      },
      {
        title: '企业级稳定性',
        description: '经过10年的不断打磨及完善，workerman早已具备企业级的稳定性，已经被数千家公司用于生产环境上。',
        icon: 'i-lucide-check-circle'
      },
      {
        title: '设计结构灵活',
        description: '系统集成了EloquentOrm 和 ThinkOrm 两种模型驱动，可以自由切换，也可以同时使用，非常灵活。',
        icon: 'i-lucide-settings'
      }
    ]
  },
  cta: {
    title: '准备好构建一个令人惊叹的网站应用了吗？',
    description: '加入数千名开发者，使用SaiAdmin构建。获取源码并开始使用。',
    links: [
      {
        label: '开始构建',
        to: '/signup',
        trailingIcon: 'i-lucide-arrow-right'
      },
      {
        label: 'GitHub',
        to: 'https://github.com/saithink/saiadmin',
        target: '_blank',
        variant: 'subtle' as const,
        icon: 'i-simple-icons-github'
      }
    ]
  }
}

const title = page.seo?.title || page.title
const description = page.seo?.description || page.description

useSeoMeta({
  titleTemplate: '',
  title,
  ogTitle: title,
  description,
  ogDescription: description
})
</script>

<template>
  <div>
    <UPageHero
      :title="page.title"
      :description="page.description"
      :links="page.hero.links"
    >
      <template #top>
        <HeroBackground />
      </template>

      <template #title>
        <span class="text-primary">{{ page.highlight }}</span>
        {{ page.title }}
      </template>

      <PromotionalVideo />
    </UPageHero>

    <UPageSection
      v-for="(section, index) in page.sections"
      :key="index"
      :title="section.title"
      :description="section.description"
      :orientation="section.orientation"
      :reverse="section.reverse"
      :features="section.features"
    >
      <ImagePlaceholder>
        <img
          :src="section.image"
          :alt="section.title"
        >
      </ImagePlaceholder>
    </UPageSection>

    <UPageSection
      :title="page.features.title"
      :description="page.features.description"
    >
      <UPageGrid>
        <UPageCard
          v-for="(item, index) in page.features.items"
          :key="index"
          v-bind="item"
          spotlight
        />
      </UPageGrid>
    </UPageSection>

    <UPageCTA
      v-bind="page.cta"
      variant="naked"
      class="overflow-hidden"
    >
      <LazyStarsBg />
    </UPageCTA>
  </div>
</template>
