// قائمة السور
const surahs = [
"الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام",
"الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد",
"إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه",
"الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء",
"النمل","القصص","العنكبوت","الروم","لقمان","السجدة",
"الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر",
"فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف",
"محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم",
"القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر",
"الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق",
"التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن",
"المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ",
"النازعات","عبس","التكوير","الانفطار","المطففين",
"الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر",
"البلد","الشمس","الليل","الضحى","الشرح","التين","العلق",
"القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر",
"العصر","الهمزة","الفيل","قريش","الماعون","الكوثر",
"الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"
];

// أسماء القراء
// أسماء القراء
const reciters = {
    "ar.alafasy": "مشاري راشد العفاسي",
    "ar.abdulbasit": "عبد الباسط عبد الصمد",
    "ar.husary": "محمود خليل الحصري",
    "ar.minshawi": "محمد صديق المنشاوي",
    "ar.sudais": "عبد الرحمن السديس",
    "ar.shuraim": "سعود الشريم",
    "ar.ajamy": "أحمد العجمي",
    "ar.muhammadayoub": "محمد أيوب",
    "ar.muhammadjibreel": "محمد جبريل"
};

// معرّفات القراء المستخدمة في API
const reciterEditions = {
    "ar.alafasy": "ar.alafasy",
    "ar.abdulbasit": "ar.abdulbasitmurattal",
    "ar.husary": "ar.husary",
    "ar.minshawi": "ar.minshawi",
    "ar.sudais": "ar.abdurrahmaansudais",
    "ar.shuraim": "ar.saoodshuraym",
    "ar.ajamy": "ar.ahmedajamy",
    "ar.muhammadayoub": "ar.muhammadayyoub",
    "ar.muhammadjibreel": "ar.muhammadjibreel"
};

let currentAyahs = [];
let currentAyahIndex = 0;
let requestNumber = 0;

// تجهيز الآية التالية مسبقًا لتقليل الفاصل بين الآيات
const nextAyahPreloader = new Audio();
nextAyahPreloader.preload = "auto";
nextAyahPreloader.setAttribute("playsinline", "");

function preloadNextAyah() {
    const nextIndex = currentAyahIndex + 1;
    if (nextIndex >= currentAyahs.length) return;

    const nextUrl = currentAyahs[nextIndex].audio;
    if (nextAyahPreloader.src !== nextUrl) {
        nextAyahPreloader.src = nextUrl;
        nextAyahPreloader.load();
    }
}

// العناصر
const timer = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lapBtn");
const surahSelect = document.getElementById("surah");
const reciterSelect = document.getElementById("reciter");
const audio = document.getElementById("quranAudio");
const playBtn = document.getElementById("playBtn");
const message = document.getElementById("message");

// متغيرات المؤقت
let elapsed = 0;
let startTime = 0;
let interval = null;
let running = false;
let lapCount = 0;


// إضافة السور للقائمة
surahs.forEach((name, index) => {
    const option = document.createElement("option");
    option.value = index + 1;
    option.textContent =
        `${index + 1} - سورة ${name}`;
    surahSelect.appendChild(option);
});


// تحويل الوقت
function formatTime(milliseconds) {
    const totalSeconds =
        Math.floor(milliseconds / 1000);
    const hours =
        Math.floor(totalSeconds / 3600);
    const minutes =
        Math.floor((totalSeconds % 3600) / 60);
    const seconds =
        totalSeconds % 60;
    return [
        hours,
        minutes,
        seconds
    ].map(number =>
        String(number).padStart(2, "0")
    ).join(":");
}


// حساب الوقت الحالي
function getElapsed() {
    if (running) {
        return elapsed + (performance.now() - startTime);
    }
    return elapsed;
}


// تحديث الشاشة
function updateTimer() {
    timer.textContent = formatTime(getElapsed());
}


// تشغيل المؤقت
function startTimer() {
    if (running) return;
    running = true;
    startTime = performance.now();
    interval = setInterval(updateTimer, 50);
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    lapBtn.disabled = false;
    document.getElementById("status").textContent =
        "المؤقت يعمل الآن";
    startBtn.textContent = "▶ يعمل";

    // تشغيل القرآن مع المؤقت
    if (audio.paused) {
        playQuran();
    }
}


// إيقاف مؤقت
function pauseTimer() {
    if (!running) return;
    elapsed += performance.now() - startTime;
    running = false;
    clearInterval(interval);
    updateTimer();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
    startBtn.textContent = "▶ استكمال";
    document.getElementById("status").textContent =
        "متوقف مؤقتًا";

    // إيقاف القرآن
    audio.pause();
    playBtn.textContent = "▶";
    document.getElementById("audioStatus").textContent =
        "متوقف";
}


// تصفير المؤقت
function resetTimer() {
    clearInterval(interval);
    running = false;
    elapsed = 0;
    lapCount = 0;
    updateTimer();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = true;
    startBtn.textContent = "▶ ابدأ";
    document.getElementById("status").textContent =
        "جاهز للبدء";
    document.getElementById("laps").innerHTML =
        "<p>ستظهر اللفات هنا</p>";

    // إيقاف التلاوة
    audio.pause();
    audio.currentTime = 0;
    playBtn.textContent = "▶";
    document.getElementById("audioStatus").textContent =
        "متوقف";
}


// تسجيل لفة
function addLap() {
    if (!running) return;
    lapCount++;
    const laps = document.getElementById("laps");
    if (lapCount === 1) {
        laps.innerHTML = "";
    }

    const row = document.createElement("div");
    row.className = "lap-row";
    const label = document.createElement("span");
    label.textContent = `اللفة ${lapCount}`;
    const time = document.createElement("b");
    time.textContent = formatTime(getElapsed());
    row.append(label, time);
    laps.prepend(row);
}


// تحديث بيانات السورة والقارئ
// function updateInfo() {
//     const surahNumber = Number(surahSelect.value);
//     const surahName = surahs[surahNumber - 1];
//     const reciter = reciterSelect.value;
//     document.getElementById("surahName").textContent =
//         `سورة ${surahName}`;
//     document.getElementById("reciterName").textContent =
//         reciters[reciter];
// }


// تحميل التلاوة من الإنترنت
// function loadQuran(autoPlay = false) {
//     const surahNumber = Number(surahSelect.value);
//     const reciter = reciterSelect.value;
//     const bitrate = reciterBitrates[reciter] || 128;

//     audio.pause();
//     audio.src = "";

//     audio.src =
//         `https://cdn.islamic.network/quran/audio-surah/${bitrate}/${reciter}/${surahNumber}.mp3`;

//     audio.load();
//     updateInfo();
//     message.textContent = "";

//     if (autoPlay) {
//         playQuran();
//     }
// }


// تشغيل القرآن
// async function playQuran() {
//     if (!audio.src) {
//         loadQuran(false);
//     }
//     try {
//         await audio.play();
//         playBtn.textContent = "Ⅱ";
//         document.getElementById("audioStatus").textContent =
//             "يعمل الآن";
//         message.textContent = "";
//     }

//     catch (error) {
//         playBtn.textContent = "▶";
//         message.textContent =
//             "تعذر تشغيل التلاوة. تأكدي من الإنترنت أو جربي قارئًا آخر.";
//     }
// }


// تشغيل وإيقاف القرآن
// function toggleQuran() {
//     if (audio.paused) {
//         playQuran();
//     } else {
//         audio.pause();
//         playBtn.textContent = "▶";
//         document.getElementById("audioStatus").textContent =
//             "متوقف";
//     }
// }


// تحديث بيانات السورة والقارئ
function updateInfo() {
    const surahNumber = Number(surahSelect.value);
    const surahName = surahs[surahNumber - 1];
    const reciter = reciterSelect.value;

    document.getElementById("surahName").textContent =
        `سورة ${surahName}`;

    document.getElementById("reciterName").textContent =
        reciters[reciter] || "قارئ غير معروف";
}

// تحميل آيات السورة من API
async function loadQuran(autoPlay = false) {
    const thisRequest = ++requestNumber;

    const surahNumber = Number(surahSelect.value);
    const reciter = reciterSelect.value;
    const edition = reciterEditions[reciter];

    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    nextAyahPreloader.pause();
    nextAyahPreloader.removeAttribute("src");
    nextAyahPreloader.load();

    currentAyahs = [];
    currentAyahIndex = 0;

    updateInfo();
    message.textContent = "جاري تحميل التلاوة...";

    try {
        const response = await fetch(
            `https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`
        );

        if (!response.ok) {
            throw new Error("API request failed");
        }

        const result = await response.json();

        // تجاهل الطلب القديم لو المستخدم غيّر السورة أو القارئ
        if (thisRequest !== requestNumber) return;

        if (
            result.code !== 200 ||
            !result.data ||
            !result.data.ayahs ||
            !result.data.ayahs.length ||
            !result.data.ayahs[0].audio
        ) {
            throw new Error("Audio not available");
        }

        currentAyahs = result.data.ayahs;

        audio.preload = "auto";
        audio.src = currentAyahs[0].audio;
        audio.load();
        preloadNextAyah();

        message.textContent = "";

        if (autoPlay) {
            await playQuran();
        }

    } catch (error) {
        if (thisRequest !== requestNumber) return;

        message.textContent =
            "التلاوة غير متاحة لهذا القارئ حاليًا. جربي قارئًا آخر.";

        playBtn.textContent = "▶";
        document.getElementById("audioStatus").textContent =
            "تعذر التحميل";

        console.error("Quran audio error:", error);
    }
}

// تشغيل القرآن
async function playQuran() {
    if (!audio.src) {
        await loadQuran(true);
        return;
    }

    try {
        await audio.play();

        playBtn.textContent = "Ⅱ";

        document.getElementById("audioStatus").textContent =
            "يعمل الآن";

        message.textContent = "";

    } catch (error) {
        playBtn.textContent = "▶";

        message.textContent =
            "تعذر تشغيل التلاوة. تحققي من الاتصال بالإنترنت.";

        console.error(error);
    }
}

// تشغيل وإيقاف القرآن
function toggleQuran() {
    if (audio.paused) {
        playQuran();
    } else {
        audio.pause();

        playBtn.textContent = "▶";

        document.getElementById("audioStatus").textContent =
            "متوقف";
    }
}



// الانتقال للسورة التالية أو السابقة
function changeSurah(direction) {
    let number = Number(surahSelect.value);
    number += direction;
    if (number > 114) {
        number = 1;
    }
    if (number < 1) {
        number = 114;
    }
    surahSelect.value = number;
    loadQuran(true);
}

// الأزرار
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);
lapBtn.addEventListener("click", addLap);
playBtn.addEventListener("click", toggleQuran);


// تغيير القارئ
reciterSelect.addEventListener("change", function() {
    loadQuran(false);

});


// تغيير السورة
surahSelect.addEventListener("change", function() {

    loadQuran(false);

});


// السورة السابقة
document.getElementById("prevBtn")
    .addEventListener("click", function() {

        changeSurah(-1);

    });


// السورة التالية
document.getElementById("nextBtn")
    .addEventListener("click", function() {

        changeSurah(1);

    });


// التحكم في مستوى الصوت
const volume = document.getElementById("volume");

volume.addEventListener("input", function() {

    audio.volume = volume.value;

    document.getElementById("volumeValue").textContent =
        Math.round(volume.value * 100) + "%";

});

audio.volume = 0.75;


// عند انتهاء السورة انتقل للسورة التالية
audio.addEventListener("playing", preloadNextAyah);

audio.addEventListener("ended", async function() {

    // الانتقال للآية التالية بعد تجهيزها مسبقًا أثناء تشغيل الآية الحالية
    currentAyahIndex++;

    if (currentAyahIndex < currentAyahs.length) {

        const nextUrl = currentAyahs[currentAyahIndex].audio;
        // استخدام نفس الرابط الذي تم تحميله مسبقًا للاستفادة من كاش المتصفح
        audio.src = nextUrl;
        audio.load();

        try {
            await audio.play();

            playBtn.textContent = "Ⅱ";

            document.getElementById("audioStatus").textContent =
                "يعمل الآن";

        } catch (error) {
            playBtn.textContent = "▶";
            document.getElementById("audioStatus").textContent =
                "متوقف";
        }

    } else {

        // انتهاء السورة والانتقال للسورة التالية
        if (Number(surahSelect.value) < 114) {
            changeSurah(1);
        } else {
            playBtn.textContent = "▶";

            document.getElementById("audioStatus").textContent =
                "انتهت التلاوة";
        }
    }
});


// في حالة حدوث مشكلة في تحميل الصوت
audio.addEventListener("error", function() {

    message.textContent =
        "حدثت مشكلة في تحميل الصوت. جربي قارئًا آخر أو تحققي من الاتصال.";

});


// تحميل السورة الأولى عند فتح الصفحة
loadQuran(false);