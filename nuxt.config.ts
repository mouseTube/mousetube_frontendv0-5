// Created by Nicolas Torquet at 10/01/2023
// torquetn@igbmc.fr
// Copyright: CNRS - INSERM - UNISTRA - ICS - IGBMC
// CNRS - Mouse Clinical Institute
// PHENOMIN, CNRS UMR7104, INSERM U964, Université de Strasbourg
// Code under GPL v3.0 licence

// https://nuxt.com/docs/api/configuration/nuxt-config
import pkg from './package.json';

const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '');
// The preview of a link (WhatsApp, Slack, Mastodon...) is read in the HTML as it is served: the
// application is not rendered on the server, so these tags are in the page itself, the same for
// all the pages. The image must have an absolute URL: it needs NUXT_PUBLIC_SITE_URL when building.
const preview = [
  { property: 'og:type', content: 'website' },
  { property: 'og:site_name', content: 'mouseTube' },
  { property: 'og:title', content: 'mouseTube - Mouse ultrasonic vocalizations' },
  {
    property: 'og:description',
    content:
      'The open database of mouse ultrasonic vocalizations: recordings, protocols, animals, equipment and analyses, shared with their DOI.',
  },
  { name: 'twitter:card', content: 'summary' },
  ...(siteUrl
    ? [
        { property: 'og:image', content: `${siteUrl}/logo_mousetube_carre.png` },
        { property: 'og:image:alt', content: 'mouseTube logo' },
      ]
    : []),
];

export default defineNuxtConfig({
  // Any value of DEBUG (even "false") turns on the debug mode of Nitro, which breaks the
  // production server (vue/timing.js not found).
  debug: false,
  nitro: { debug: false, timing: false },
  ssr: false,
  devtools: { enabled: true },
  css: ['vuetify/lib/styles/main.sass', '@mdi/font/css/materialdesignicons.min.css'],

  build: {
    transpile: ['vuetify'],
  },

  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/png', href: '/favicon.png' }],
      meta: preview,
      titleTemplate: '%s %separator mouseTube',
    },
  },

  compatibilityDate: '2025-01-10',
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000/api',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || '',
      appVersion: pkg.version,
    },
  },
});
