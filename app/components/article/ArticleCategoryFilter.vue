<script setup lang="ts">
import type { CategoryItem } from '~/types/cms'

const props = defineProps<{
  categories: CategoryItem[]
  modelValue: string | number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const selectedCategory = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 py-4">
    <UButton
      v-for="category in categories"
      :key="category.id"
      :label="category.category_name"
      :icon="category.icon"
      size="sm"
      :variant="selectedCategory == category.id ? 'solid' : 'ghost'"
      :color="selectedCategory == category.id ? 'primary' : 'neutral'"
      class="transition-all duration-200"
      @click="selectedCategory = category.id ?? ''"
    >
      <template v-if="category.count !== undefined" #trailing>
        <span
          class="text-xs px-1.5 py-0.5 rounded-full"
          :class="selectedCategory === category.id
            ? 'bg-white/20 text-white'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-500'"
        >
          {{ category.count }}
        </span>
      </template>
    </UButton>
  </div>
</template>
