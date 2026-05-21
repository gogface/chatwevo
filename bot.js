// bot.js
// بوت آلي يرسل رسائل تذكيرية كل 60 ثانية إلى قاعدة البيانات

let botInterval = null;

export function initBot(database, currentUserEmail, currentSessionId) {
    // منع تشغيل البوت أكثر من مرة
    if (botInterval) {
        clearInterval(botInterval);
    }

    const messagesRef = database.ref ? database.ref('user_messages') : ref(database, 'user_messages');
    // نستخدم طريقة متوافقة: getDatabase ref style
    const getMessagesRef = (db) => {
        if (db.ref) return db.ref('user_messages');
        return ref(db, 'user_messages');
    };

    const finalRef = getMessagesRef(database);
    
    // قائمة الرسائل التي يرسلها البوت (أدعية، تذكير، تحية)
    const botMessagesList = [
        "🌹 كيف حالكم يا حلوين؟ أسأل الله لكم السعادة",
        "📿 صلوا على النبي ﷺ: «اللهم صلِّ على محمد»",
        "💚 اذكروا الله كثيراً: سبحان الله والحمد لله ولا إله إلا الله والله أكبر",
        "🌸 قال رسول الله ﷺ: مَن قال سبحان الله وبحمده في يوم مائة مرة حُطَّت خطاياه",
        "✨ استغفروا الله إنه كان غفاراً",
        "🍃 لا تنسوا قراءة سورة الكهف يوم الجمعة",
        "🤲 اللهم اجعلنا من الذاكرين الله كثيراً",
        "🌙 كيف أحوالكم؟ تذكروا أن ذكر الله يريح القلوب",
        "💎 صلوا على النبي صلى الله عليه وسلم"
    ];

    let lastMessageIndex = 0;
    
    // دالة إرسال رسالة البوت
    async function sendBotMessage() {
        try {
            // اختيار رسالة عشوائية أو دورية
            const randomIndex = Math.floor(Math.random() * botMessagesList.length);
            const botText = botMessagesList[randomIndex];
            
            const newBotMessage = {
                userEmail: "system_bot@noor.com",   // بريد مميز للبوت
                sessionId: "bot_auto_session",
                text: botText,
                timestamp: new Date().toLocaleString('ar-EG', { hour: '2-digit', minute:'2-digit', day:'2-digit', month:'short' }),
                date: new Date().toISOString(),
                isBot: true
            };
            
            // إضافة الرسالة إلى Firebase
            if (database.ref) {
                // Realtime Database SDK القديم
                const newRef = database.ref('user_messages').push();
                await newRef.set(newBotMessage);
            } else {
                // Modular SDK
                const { push, set } = await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js");
                const newMsgRef = push(ref(database, 'user_messages'));
                await set(newMsgRef, newBotMessage);
            }
            console.log("🤖 البوت أرسل:", botText);
        } catch (error) {
            console.error("فشل إرسال رسالة البوت:", error);
        }
    }
    
    // البدء في الإرسال كل 60 ثانية (60000 مللي ثانية)
    // نبدأ فوراً بعد ثانيتين من تحميل الصفحة لكي لا يتزاحم مع رسائل الترحيب
    setTimeout(() => {
        sendBotMessage(); // أول رسالة فورية
        botInterval = setInterval(sendBotMessage, 60000); // كل دقيقة
    }, 2000);
    
    // تنظيف البوت عند مغادرة الصفحة (اختياري)
    window.addEventListener('beforeunload', () => {
        if (botInterval) {
            clearInterval(botInterval);
        }
    });
}

// دالة مساعدة لإيقاف البوت (إذا أردت استخدامها في console)
window.stopBot = function() {
    if (window._botInterval) clearInterval(window._botInterval);
    console.log("تم إيقاف البوت");
};