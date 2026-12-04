import { defineConfig } from 'vitepress';

export default defineConfig({
  title: 'IGRAjs',
  description: 'Documentation for the IGRAjs creative-coding framework.',
  cleanUrls: true,
  srcExclude: ['README.md'],
  themeConfig: {
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/baba-smila/sacredjs' },
    ],
  },
});
