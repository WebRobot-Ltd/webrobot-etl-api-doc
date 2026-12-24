import { h } from 'vue'
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import ApiReference from './ApiReference.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: {
    setup() {
      const { frontmatter } = useData()
      return () => h(DefaultTheme.Layout, null, { 'page-top': () => (frontmatter.value.apiReference ? h(ApiReference) : null) })
    },
  },
}
