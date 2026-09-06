export default defineNuxtConfig({
  ssr:false,
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },

  runtimeConfig: {
    public: {
      API_URL:process.env.API_URL,
    }
  },

  app: {
    head: {
      title: 'KDM',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [ 
        {
          rel: 'stylesheet',
          href: 'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',
        },
        {
          rel:'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap'
        }
      ],
      script: [
   
        {
          src: 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
          integrity: 'sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz',
          crossorigin: 'anonymous',
          tagPosition: 'bodyClose' 
        },

        { src: 'https://accounts.google.com/gsi/client', async: true, defer: true },
        
      ]
    }
  },

  image:{
    domain:['drive.google.com'],

    remotePatterns:[
      {
        protocol : 'https',
        hostname:'drive.google.com',
        pathname: '/uc',
      }
    ]
  },

  css: [
    'bootstrap/dist/css/bootstrap.min.css',   
    'bootstrap-icons/font/bootstrap-icons.css', 
    '~/assets/main.css'                 
  ],


  plugins: [
            '~/plugins/bootstrap.client.ts',
            ],

  
 
  modules: ['@nuxtjs/sitemap', '@nuxtjs/robots', '@nuxt/image','@pinia/nuxt', 'pinia-plugin-persistedstate/nuxt'],


  sitemap: {
    siteUrl: process.env.SITE_URL,
    trailingSlash: false
  },

  vite:{
    define:{'global':{},},

  },
  
  robots: {
    userAgent: '*',
    disallow: '/admin',
    allow: '/'
  }
})
