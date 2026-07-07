// دالة تطبيق هندسة اتجاهات النصوص والتنسيقات واستبدال الكلمات طبقاً للغة الحالية المحددة
function applyLanguageLayout(lang) {
    const htmlElement = document.documentElement;
    const heroText = document.getElementById('heroTextContainer');
    const timelineContainer = document.getElementById('timelineContainer');
    const timelineMarkers = document.querySelectorAll('.timeline-marker');
    const navLinks = document.getElementById('navLinks');

    // 1. التعامل مع اتجاه الصفحة ومحاذاة كتل النصوص طبقاً للغة المفتوحة
    if (lang === 'ar') {
        htmlElement.dir = 'rtl';
        htmlElement.lang = 'ar';
        
        if (heroText) {
            heroText.classList.remove('lg:text-left');
            heroText.classList.add('lg:text-right');
        }
        
        if (navLinks) {
            navLinks.classList.remove('space-x-6');
            navLinks.classList.add('space-x-6', 'space-x-reverse');
        }
        
        if (timelineContainer) {
            timelineContainer.classList.remove('border-l-5', 'pl-6', 'md:pl-10', 'ml-4', 'md:mx-auto');
            timelineContainer.classList.add('border-r-5', 'pr-6', 'md:pr-10', 'mr-4', 'md:mx-auto');
        }
        
        timelineMarkers.forEach(marker => {
            marker.className = marker.className.replace(/(-?left-\S+)/g, ''); 
            marker.classList.add('-right-[15px]', 'md:-right-[19px]');
        });
    } else {
        htmlElement.dir = 'ltr';
        htmlElement.lang = lang;
        
        if (heroText) {
            heroText.classList.remove('lg:text-right');
            heroText.classList.add('lg:text-left');
        }
        
        if (navLinks) {
            navLinks.classList.remove('space-x-reverse');
            navLinks.classList.add('space-x-6');
        }
        
        if (timelineContainer) {
            timelineContainer.classList.remove('border-r-5', 'pr-6', 'md:pr-10', 'mr-4', 'md:mx-auto');
            timelineContainer.classList.add('border-l-5', 'pl-6', 'md:pl-10', 'ml-4', 'md:mx-auto');
        }
        
        timelineMarkers.forEach(marker => {
            marker.className = marker.className.replace(/(-?right-\S+)/g, ''); 
            marker.classList.add('-left-[15px]', 'md:-left-[19px]');
        });
    }

    // 2. تكرار البحث البرمجي على كل عنصر يحمل الواصفة (data-i18n) لاستبدال نصّه الفعلي
    const i18nElements = document.querySelectorAll('[data-i18n]');
    i18nElements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        
        // التأكد من أن كائن الترجمة المجلوب من ملف 'translations.js' يحتوي على كود اللغة والمفتاح المطلوب
        if (typeof translations !== 'undefined' && translations[lang] && translations[lang][key]) {
            const translationValue = translations[lang][key];
            
            // إذا كان النص يحتوي على أكواد HTML (مثل الوسم <span class='...'>)، نقوم بحقنه كـ innerHTML
            if (translationValue.includes('<span') || translationValue.includes('<b')) {
                element.innerHTML = translationValue;
            } else {
                element.textContent = translationValue;
            }
        }
    });

    // 3. تحديث نصوص التلميحات (Placeholders) لحقول الإدخال في صندوق التواصل لتعمل مع تغيير اللغة
    if (typeof translations !== 'undefined' && translations[lang]) {
        const formName = document.getElementById('formName');
        const formEmail = document.getElementById('formEmail');
        const formMessage = document.getElementById('formMessage');

        if (formName) formName.placeholder = translations[lang]['placeholder_name'] || '';
        if (formEmail) formEmail.placeholder = translations[lang]['placeholder_email'] || '';
        if (formMessage) formMessage.placeholder = translations[lang]['placeholder_message'] || '';
    }
}

// انتظر تحميل عناصر الصفحة بالكامل قبل تشغيل الأكواد ومراقبة الأحداث
document.addEventListener('DOMContentLoaded', () => {
    const langSelector = document.getElementById('langSelector');
    const contactForm = document.getElementById('contactForm');

    // تشغيل الموقع باللغة الإنجليزية كوضع افتراضي ومستقر عند التحميل الأول
    applyLanguageLayout('en');

    // مراقبة أداة تبديل اللغات لتحديث الموقع فوراً فور قيام المستخدم بتغيير الخيار من الـ Select
    if (langSelector) {
        langSelector.addEventListener('change', function() {
            applyLanguageLayout(this.value);
        });
    }

    // ربط إرسال البيانات فوراً لـ Telegram Bot API شخصي
    if (contactForm) {
        contactForm.addEventListener('submit', function(event) {
            event.preventDefault(); 

            const currentLang = langSelector ? langSelector.value : 'en';

            // ⚠️ املأ البيانات الشخصية لبوت التليغرام هنا ليعمل الإرسال الحي فوراً:
            const telegramBotToken = '8835902887:AAEMTL8dbcLRZmxdiPC3CiGGdD2hI_zdpWc'; 
            const telegramChatId = '5680878039';     

            const name = document.getElementById('formName').value;
            const email = document.getElementById('formEmail').value;
            const message = document.getElementById('formMessage').value;

            const textMessage = `
⚡ *New Neo-Brutalist Message for Younis!* ⚡
👤 *Name:* ${name}
📧 *Email:* ${email}
📝 *Message:*
${message}
            `;

            const url = `https://api.telegram.org/bot${telegramBotToken}/sendMessage`;

            fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: telegramChatId,
                    text: textMessage,
                    parse_mode: 'Markdown'
                })
            })
            .then(response => {
                if (response.ok) {
                    if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang]['alert_success']) {
                        alert(translations[currentLang]['alert_success']);
                    } else {
                        alert("Success / تم الإرسال بنجاح!");
                    }
                    contactForm.reset();
                } else {
                    if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang]['alert_error']) {
                        alert(translations[currentLang]['alert_error']);
                    } else {
                        alert("Error / حدث خطأ أثناء الإرسال");
                    }
                }
            })
            .catch(error => {
                console.error('Error:', error);
                if (typeof translations !== 'undefined' && translations[currentLang] && translations[currentLang]['alert_fail']) {
                    alert(translations[currentLang]['alert_fail']);
                } else {
                    alert("Connection failed / فشل الاتصال بالشبكة");
                }
            });
        });
    }
});