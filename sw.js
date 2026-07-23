/**
 * sw.js - Service Worker للتخزين المؤقت (Offline Caching)
 * يقوم بتخزين ملفات الصفحة محلياً لتعمل بدون إنترنت بعد أول زيارة
 */

// إصدار الكاش - غيّر هذه القيمة عند تحديث الملفات لمسح الكاش القديم
var CACHE_VERSION = 'v1.0.0';

// قائمة الملفات المطلوب تخزينها
var CACHE_FILES = [
    './',
    './index.html',
    './style.css',
    './main.js',
    './manifest.json'
];

// ===== حدث التثبيت: تخزين الملفات في الكاش =====
self.addEventListener('install', function(event) {
    console.log('Service Worker: بدء التثبيت...');
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then(function(cache) {
                console.log('Service Worker: جاري تخزين الملفات في الكاش');
                return cache.addAll(CACHE_FILES);
            })
            .then(function() {
                console.log('Service Worker: تم تخزين جميع الملفات بنجاح');
                // فرض التنشيط الفوري
                return self.skipWaiting();
            })
            .catch(function(error) {
                console.error('Service Worker: خطأ في التخزين:', error);
            })
    );
});

// ===== حدث التنشيط: مسح الكاش القديم =====
self.addEventListener('activate', function(event) {
    console.log('Service Worker: بدء التنشيط...');
    event.waitUntil(
        caches.keys()
            .then(function(cacheNames) {
                return Promise.all(
                    cacheNames
                        .filter(function(cacheName) {
                            // حذف جميع الكاش ما عدا الحالي
                            return cacheName !== CACHE_VERSION;
                        })
                        .map(function(cacheName) {
                            console.log('Service Worker: حذف كاش قديم:', cacheName);
                            return caches.delete(cacheName);
                        })
                );
            })
            .then(function() {
                // التحكم في جميع الصفحات المفتوحة فوراً
                return self.clients.claim();
            })
    );
});

// ===== حدث الجلب: تقديم الملفات من الكاش أو الشبكة =====
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(cachedResponse) {
                // إذا وُجد الملف في الكاش، اعرضه
                if (cachedResponse) {
                    console.log('Service Worker: تقديم من الكاش:', event.request.url);
                    return cachedResponse;
                }

                // وإلا، اجلبه من الشبكة واحفظه في الكاش
                return fetch(event.request)
                    .then(function(networkResponse) {
                        // التحقق من أن الاستجابة صالحة
                        if (!networkResponse || networkResponse.status !== 200) {
                            return networkResponse;
                        }

                        // نسخ الاستجابة لأن الاستجابة الأصلية لا يمكن إعادة استخدامها
                        var responseToCache = networkResponse.clone();

                        caches.open(CACHE_VERSION)
                            .then(function(cache) {
                                cache.put(event.request, responseToCache);
                            });

                        return networkResponse;
                    })
                    .catch(function() {
                        // إذا فشل الاتصال بالشبكة ولم يكن هناك كاش
                        // يمكن إرجاع صفحة خطأ مخصصة
                        return new Response(
                            '<!DOCTYPE html><html><body style="background:#121212;color:#e0e0e0;text-align:center;padding:50px;font-family:sans-serif;"><h1>غير متصل</h1><p>لا يوجد اتصال بالإنترنت والملف غير مخزون مؤقتاً.</p></body></html>',
                            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
                        );
                    });
            })
    );
});
