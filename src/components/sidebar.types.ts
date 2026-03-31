import type { Component } from 'vue'

export interface SidebarNavItem {
  key: string
  label: string
  icon?: Component
  badge?: string | number
}

export interface SidebarSectionCard {
  title: string
  description?: string
}

export interface SidebarSessionItem {
  id: string
  title: string
  pinned?: boolean
}
