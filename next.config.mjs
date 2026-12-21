const prod=process.env.NODE_ENV==='production'
const csp=[
 "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'",
 "form-action 'self'", "script-src https://player.vimeo.com 'self' 'unsafe-inline' https://www.youtube.com https://s.ytimg.com"+(prod?'':" 'unsafe-eval'"),
 "style-src 'self' 'unsafe-inline'", "img-src 'self' data: https:", "font-src 'self' data:",
 "frame-src https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com",
 "connect-src 'self' https://www.youtube.com https://www.youtube-nocookie.com"+(prod?'':' ws:')
].join('; ')
export default {
 poweredByHeader:false, reactStrictMode:true,
 async headers(){return [{source:'/:path*',headers:[
  {key:'Content-Security-Policy',value:csp},
  {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
  {key:'X-Content-Type-Options',value:'nosniff'},
  {key:'Permissions-Policy',value:'autoplay=(self "https://player.vimeo.com" "https://www.youtube.com"), fullscreen=(self "https://player.vimeo.com" "https://www.youtube.com"), camera=(), microphone=(), geolocation=()'},
  {key:'X-Frame-Options',value:'DENY'}
 ]}]}
}
