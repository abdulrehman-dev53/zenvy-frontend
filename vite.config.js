// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'

// export default defineConfig({
//   plugins: [react(), tailwindcss()],
  
//   server: {
//     proxy: {
//       "/api": {
//         target: "https://zenvy-backend-six.vercel.app", // your backend
//         changeOrigin: true,
//         secure: false
//       }
//     }
//   }
// })
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // proxy hata do — production mein kaam nahi karta
})