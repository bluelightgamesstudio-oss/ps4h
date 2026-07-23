/**
 * main.js - الملف الرئيسي للتحكم في واجهة GoldHEN Loader
 * يحتوي على جميع الدوال المسؤولة عن التعامل مع الأزرار وتحديث صندوق الحالة
 */

// ===== عناصر DOM المستخدمة في الصفحة =====
const statusIcon = document.getElementById('statusIcon');
const statusText = document.getElementById('statusText');

// ===== دالة تحديث صندوق الحالة =====
/**
 * تحدث حالة صندوق الحالة بناءً على نوع الرسالة
 * @param {string} message - النص المعروض في الصندوق
 * @param {string} type - نوع الحالة: 'ready', 'loading', 'success', 'error'
 */
function updateStatus(message, type = 'ready') {
    statusText.textContent = message;

    // إعادة تعيين فئات الأيقونة
    statusIcon.classList.remove('loading', 'error');

    // تعيين الأيقونة واللون حسب نوع الحالة
    switch (type) {
        case 'loading':
            statusIcon.textContent = '⏳';
            statusIcon.classList.add('loading');
            break;
        case 'success':
            statusIcon.textContent = '✅';
            break;
        case 'error':
            statusIcon.textContent = '❌';
            statusIcon.classList.add('error');
            break;
        default:
            statusIcon.textContent = '●';
    }
}

// ===== دالة تحميل وتفعيل GoldHEN =====
/**
 * تبدأ عملية تحميل وتفعيل GoldHEN
 * تقوم باستدعاء السيرفر المحلي أو ملف البنية التحتية
 */
function loadGoldHEN() {
    updateStatus('جاري البحث عن الفلاشة وتفعيل GoldHEN...', 'loading');

    // محاولة الاتصال بسيرفر GoldHEN المحلي
    // على PS4، عادةً ما يعمل السيرفر على المنفذ 9090
    var exploitUrl = 'http://127.0.0.1:9090';

    fetch(exploitUrl, {
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-store'
    })
    .then(function(response) {
        updateStatus('تم الاتصال بسيرفر GoldHEN بنجاح!', 'success');
    })
    .catch(function(error) {
        // إذا فشل الاتصال، حاول البحث عن السيرفر على منافذ أخرى
        console.log('البحث عن سيرفر GoldHEN...');
        updateStatus('جاري البحث عن سيرفر GoldHEN...', 'loading');

        // محاولة الاتصال على المنفذ 8080 كبديل
        fetch('http://127.0.0.1:8080', {
            method: 'GET',
            mode: 'no-cors',
            cache: 'no-store'
        })
        .then(function(response) {
            updateStatus('تم العثور على السيرفر على المنفذ 8080!', 'success');
        })
        .catch(function(error2) {
            // إذا لم يتم العثور على أي سيرفر
            setTimeout(function() {
                try {
                    // استدعاء دالة التفعيل إذا كانت متاحة في بيئة GoldHEN
                    if (typeof GoldHEN !== 'undefined' && typeof GoldHEN.load === 'function') {
                        GoldHEN.load();
                        updateStatus('تم تفعيل GoldHEN بنجاح!', 'success');
                    } else {
                        updateStatus('لم يتم العثور على سيرفر GoldHEN. تأكد من تشغيل الفلاشة أولاً.', 'error');
                    }
                } catch (e) {
                    updateStatus('خطأ في التفعيل: ' + e.message, 'error');
                }
            }, 2000);
        });
    });
}

// ===== دالة إعادة تحميل الصفحة =====
function reloadPage() {
    updateStatus('جاري إعادة التحميل...', 'loading');
    setTimeout(function() {
        window.location.reload();
    }, 500);
}

// ===== دالة فتح مساحة التخزين =====
/**
 * تفتح إدارة التخزين المحلي أو تعرض معلومات مساحة التخزين
 */
function openStorage() {
    updateStatus('جاري فتح مساحة التخزين...', 'loading');

    try {
        // حساب مساحة التخزين المستخدمة
        var usedStorage = 0;
        for (var key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                usedStorage += localStorage[key].length * 2;
            }
        }

        var usedMB = (usedStorage / (1024 * 1024)).toFixed(2);
        updateStatus('التخزين المحلي: ' + usedMB + ' ميجابايت مستخدمة', 'success');
    } catch (e) {
        updateStatus('خطأ في الوصول للتخزين: ' + e.message, 'error');
    }
}

// ===== دالة مسح الكاش المحلي =====
/**
 * تمسح جميع البيانات المخزنة مؤقتاً في المتصفح
 */
function clearCache() {
    updateStatus('جاري مسح الكاش...', 'loading');

    try {
        // مسح التخزين المحلي
        localStorage.clear();
        sessionStorage.clear();

        // مسح كاش Service Worker إذا كان مدعوماً
        if ('caches' in window) {
            caches.keys().then(function(cacheNames) {
                return Promise.all(
                    cacheNames.map(function(cacheName) {
                        return caches.delete(cacheName);
                    })
                );
            }).then(function() {
                updateStatus('تم مسح الكاش بنجاح!', 'success');
            });
        } else {
            updateStatus('تم مسح التخزين المحلي!', 'success');
        }
    } catch (e) {
        updateStatus('خطأ في مسح الكاش: ' + e.message, 'error');
    }
}

// ===== دالة عرض معلومات الجهاز =====
/**
 * تعرض معلومات về الجهاز والمتصفح
 */
function showDeviceInfo() {
    updateStatus('جاري تحميل معلومات الجهاز...', 'loading');

    setTimeout(function() {
        var info = [];

        // اسم المتصفح
        info.push('المتصفح: ' + (navigator.userAgent.split(' ').pop() || 'غير معروف'));

        // اللغة
        info.push('اللغة: ' + (navigator.language || 'غير محددة'));

        // ما إذا كان Service Worker مدعوماً
        info.push('Service Worker: ' + ('serviceWorker' in navigator ? 'مدعوم' : 'غير مدعوم'));

        // حالة الاتصال
        info.push('الاتصال: ' + (navigator.onLine ? 'متصل' : 'غير متصل'));

        var message = info.join(' | ');
        updateStatus(message, 'success');
    }, 800);
}

// ===== دالة عرض السجلات =====
/**
 * تعرض آخر السجلات والرسائل المسجلة في الصفحة
 */
function showLogs() {
    updateStatus('جاري تحميل السجلات...', 'loading');

    setTimeout(function() {
        var logEntries = [];

        // جمع آخر رسائل الحالة
        logEntries.push('آخر تحديث: ' + statusText.textContent);

        // معلومات النظام
        logEntries.push('الوقت: ' + new Date().toLocaleTimeString('ar-SA'));
        logEntries.push('Online: ' + (navigator.onLine ? 'نعم' : 'لا'));

        // عدد مرات التخزين
        var storageCount = 0;
        for (var key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                storageCount++;
            }
        }
        logEntries.push('عناصر التخزين: ' + storageCount);

        var message = logEntries.join(' | ');
        updateStatus(message, 'success');
    }, 500);
}

// ===== تسجيل Service Worker =====
/**
 * يسجل ملف Service Worker للتخزين المؤقت عند تحميل الصفحة
 */
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(function(registration) {
                console.log('تم تسجيل Service Worker بنجاح:', registration.scope);
            })
            .catch(function(error) {
                console.log('فشل تسجيل Service Worker:', error);
            });
    }
}

// ===== تهيئة الصفحة عند التحميل =====
window.addEventListener('DOMContentLoaded', function() {
    // تسجيل Service Worker
    registerServiceWorker();

    // عرض رسالة ترحيب
    updateStatus('جاهز - اضغط على زر تفعيل GoldHEN', 'ready');
});

// ===== مستمع حدث الاتصال =====
window.addEventListener('online', function() {
    updateStatus('تم استعادة الاتصال بالإنترنت', 'success');
});

window.addEventListener('offline', function() {
    updateStatus('أوفلاين - العمل بدون إنترنت', 'ready');
});
