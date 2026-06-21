/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope

self.addEventListener('install', (_event) => {
  console.log('[SW] Installing service worker...')
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...')
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
  // Offline fallback for navigation requests
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        // If offline and navigate request fails, try to serve offline page
        return caches.match('/index.html').then((response) => {
          return response || new Response('Offline - Please try again when connected', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: new Headers({ 'Content-Type': 'text/plain' })
          })
        })
      })
    )
    return
  }

  // Cache first strategy for assets
  if (
    event.request.method === 'GET' &&
    (event.request.url.includes('/assets/') ||
      event.request.url.endsWith('.js') ||
      event.request.url.endsWith('.css'))
  ) {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request)
      })
    )
    return
  }

  // Network first strategy for API calls
  if (event.request.url.includes('firestore') || event.request.url.includes('googleapis')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) {
            const responseClone = response.clone()
            caches.open('api-cache').then((cache) => {
              cache.put(event.request, responseClone)
            })
          }
          return response
        })
        .catch(() => {
          return caches.match(event.request).then((response) => {
            return (
              response ||
              new Response('Unable to fetch from server', {
                status: 503,
                statusText: 'Service Unavailable'
              })
            )
          })
        })
    )
    return
  }

  // Default strategy
  event.respondWith(fetch(event.request))
})

// Handle messages for update notifications
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
