export const MEDICAL_DISCLAIMER_EN = 'Wellness guidance, not medical advice. See a doctor for severe or persistent symptoms.';
export const MEDICAL_DISCLAIMER_HI = 'यह केवल वेलनेस मार्गदर्शन है, चिकित्सकीय सलाह नहीं। गंभीर या लगातार लक्षणों के लिए डॉक्टर से मिलें।';
function parseUtcDate(dateInput) {
    if (dateInput instanceof Date) {
        return new Date(Date.UTC(dateInput.getUTCFullYear(), dateInput.getUTCMonth(), dateInput.getUTCDate()));
    }
    const [y, m, d] = String(dateInput).slice(0, 10).split('-').map(Number);
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}
function formatUtcDate(date) {
    return date.toISOString().slice(0, 10);
}
/**
 * Determines the cycle phase for a given 1-based day inside a cycle.
 */
export function resolvePhaseForDay(dayOfCycle, cycleLengthDays, periodLengthDays) {
    if (dayOfCycle <= periodLengthDays)
        return 'menstrual';
    const ovulationDay = Math.max(periodLengthDays + 3, cycleLengthDays - 14);
    if (dayOfCycle < ovulationDay - 1)
        return 'follicular';
    if (dayOfCycle <= ovulationDay + 1)
        return 'ovulation';
    return 'luteal';
}
const PHASE_LIBRARY = {
    menstrual: {
        labelEn: 'Menstrual Phase',
        labelHi: 'मासिक धर्म चरण (Menstrual)',
        intensity: 'gentle',
        workoutTitleEn: 'Restorative Mobility & Pelvic Release (20–30 min)',
        workoutTitleHi: 'आरामदायक स्ट्रेचिंग और पेल्विक रिलीज़ (20–30 मिनट)',
        workoutRoutineEn: [
            'Supta Baddha Konasana (Reclined Butterfly) — 4 min',
            'Cat-Cow slow spinal flow — 8 reps x 2 sets',
            'Supported Child’s Pose with pillow — 3 min',
            'Slow diaphragmatic belly breathing — 5 min',
        ],
        workoutRoutineHi: [
            'सुप्त बद्ध कोणासन (Reclined Butterfly) — 4 मिनट',
            'कैट-काउ धीमा स्पाइनल फ्लो — 8 दोहराव x 2 सेट',
            'तकिये के सहारे बालासन (Child’s Pose) — 3 मिनट',
            'धीमी डायाफ्रामिक श्वास — 5 मिनट',
        ],
        dietFocusEn: [
            'Warm iron-rich moong dal khichdi with ghee & jeera',
            'Ajwain + ginger + jaggery herbal warm water for cramps',
            'Soaked raisins, dates, and spinach/palak soup for iron & magnesium',
        ],
        dietFocusHi: [
            'गर्म आयरन-युक्त मूंग दाल खिचड़ी (घी और जीरा के साथ)',
            'ऐंठन के लिए अजवाइन + अदरक + गुड़ का गर्म पानी',
            'भीगी किशमिश, खजूर और पालक सूप (आयरन और मैग्नीशियम)',
        ],
        crampReliefEn: [
            'Apply a warm heating pad on lower abdomen for 15 minutes',
            'Gentle clockwise abdominal breathing + legs-up-the-wall pose',
            'Book an At-Home 1-Hour Micro Gym guide with a warm comfort kit',
        ],
        crampReliefHi: [
            'पेट के निचले हिस्से पर 15 मिनट गर्म पानी की थैली रखें',
            'हल्की पेट की श्वास और दीवार के सहारे पैर ऊपर (Viparita Karani)',
            'घर पर 1 घंटे की महिला गाइड (हॉट पैक किट के साथ) बुक करें',
        ],
    },
    follicular: {
        labelEn: 'Follicular Phase',
        labelHi: 'फॉलिक्युलर चरण (Follicular)',
        intensity: 'moderate',
        workoutTitleEn: 'PCOD Insulin-Sensitivity Strength & Flow (40 min)',
        workoutTitleHi: 'PCOD इंसुलिन-सेंसिटिविटी स्ट्रेंथ और फ्लो (40 मिनट)',
        workoutRoutineEn: [
            'Goblet squats & glute bridges — 3 sets x 12 reps',
            'Incline dumbbell chest press & rows — 3 sets x 10 reps',
            'Brisk incline treadmill walk — 15 min',
            'Core dead-bug stability — 3 sets x 10 reps/side',
        ],
        workoutRoutineHi: [
            'गॉब्लेट स्क्वैट्स और ग्लूट ब्रिज — 3 सेट x 12 दोहराव',
            'डम्बल चेस्ट प्रेस और रो — 3 सेट x 10 दोहराव',
            'तेज़ इनक्लाइन वॉक — 15 मिनट',
            'कोर डेड-बग स्टेबिलिटी — 3 सेट x 10/साइड',
        ],
        dietFocusEn: [
            'High-protein besan chilla or sprouted moong salad at breakfast',
            'Flaxseeds (1 tbsp) + pumpkin seeds for estrogen balance',
            'Fermented curd/buttermilk + high-fiber millets (jowar/bajra roti)',
        ],
        dietFocusHi: [
            'नाश्ते में हाई-प्रोटीन बेसन चीला या अंकुरित मूंग सलाद',
            'हार्मोन संतुलन के लिए 1 चम्मच अलसी और कद्दू के बीज',
            'दही/छाछ और फाइबर युक्त ज्वार/बाजरा रोटी',
        ],
        crampReliefEn: [
            'Keep hydrated with 2.5L water + lemon mint',
            '5 min hip-flexor opening after strength sets',
        ],
        crampReliefHi: [
            'दिन भर 2.5 लीटर पानी और नींबू-पुदीना पिएं',
            'स्ट्रेंथ सेट के बाद 5 मिनट हिप-फ्लेक्सर स्ट्रेच करें',
        ],
    },
    ovulation: {
        labelEn: 'Ovulation Phase',
        labelHi: 'ओव्यूलेशन चरण (Ovulation)',
        intensity: 'energized',
        workoutTitleEn: 'Peak Energy Women-Only Gym Strength Session (45 min)',
        workoutTitleHi: 'पीक एनर्जी महिला-विशेष जिम स्ट्रेंथ सत्र (45 मिनट)',
        workoutRoutineEn: [
            'Compound lower-body circuit: lunges + Romanian deadlifts — 3 x 10',
            'Lat pulldown & overhead press — 3 x 10',
            'Low-impact boxing / cycling intervals — 12 min',
            'Cooldown pigeon & hamstring stretch — 6 min',
        ],
        workoutRoutineHi: [
            'लोअर-बॉडी सर्किट: लंजेस + रोमानियन डेडलिफ्ट — 3 x 10',
            'लैट पुलडाउन और शोल्डर प्रेस — 3 x 10',
            'लो-इम्पैक्ट साइकिलिंग इंटरवल्स — 12 मिनट',
            'कूलडाउन पिजन और हैमस्ट्रिंग स्ट्रेच — 6 मिनट',
        ],
        dietFocusEn: [
            'Anti-inflammatory turmeric + black pepper + leafy greens',
            'Paneer / tofu / boiled chana bowl with colorful veggies',
            'Berries, pomegranate, and chamomile or spearmint tea (great for PCOD)',
        ],
        dietFocusHi: [
            'सूजन-रोधी हल्दी + काली मिर्च और हरी पत्तेदार सब्ज़ियाँ',
            'पनीर / टोफू / उबले चने का बाउल रंगीन सब्ज़ियों के साथ',
            'अनार और स्पीयरमिंट/पुदीना चाय (PCOD में लाभकारी)',
        ],
        crampReliefEn: [
            'Avoid skipping warmups to protect ligaments during peak estrogen',
            'Magnesium-rich almonds if mild mid-cycle pelvic twinge occurs',
        ],
        crampReliefHi: [
            'जोड़ों की सुरक्षा के लिए वॉर्मअप ज़रूर करें',
            'हल्के दर्द में मैग्नीशियम युक्त भीगे बादाम लें',
        ],
    },
    luteal: {
        labelEn: 'Luteal Phase',
        labelHi: 'ल्यूटियल चरण (Luteal)',
        intensity: 'steady',
        workoutTitleEn: 'Low-Cortisol Pilates & Steady Zone-2 Strength (35 min)',
        workoutTitleHi: 'लो-कोर्टिसोल पिलेट्स और स्थिर स्ट्रेंथ (35 मिनट)',
        workoutRoutineEn: [
            'Slow tempo resistance band glute & back circuit — 3 x 12',
            'Mat Pilates pelvic tilts & side-lying leg lifts — 12 min',
            'Steady outdoor or treadmill walk — 15 min',
            'Box breathing cooldown to tame PMS cortisol — 5 min',
        ],
        workoutRoutineHi: [
            'रेसिस्टेंस बैंड ग्लूट और बैक सर्किट — 3 x 12',
            'मैट पिलेट्स पेल्विक टिल्ट और लेग लिफ्ट्स — 12 मिनट',
            'स्थिर गति से वॉक — 15 मिनट',
            'तनाव कम करने के लिए बॉक्स ब्रीदिंग — 5 मिनट',
        ],
        dietFocusEn: [
            'Complex low-GI carbs: oats, brown rice, sweet potato to curb PMS cravings',
            'Sesame (til) + sunflower seeds (seed cycling luteal support)',
            'Dark chocolate (70%+) + roasted makhana for magnesium & steady glucose',
        ],
        dietFocusHi: [
            'कॉम्प्लेक्स लो-GI कार्ब्स: ओट्स, ब्राउन राइस, शकरकंद (क्रेविंग्स रोकने हेतु)',
            'तिल और सूरजमुखी के बीज (ल्यूटियल सीड साइकलिंग)',
            '70% डार्क चॉकलेट और भुने मखाने (मैग्नीशियम और शुगर नियंत्रण)',
        ],
        crampReliefEn: [
            'Reduce excess salt & caffeine to minimize bloating',
            'Gentle seated forward fold + warm fennel (saunf) tea after meals',
        ],
        crampReliefHi: [
            'सूजन कम करने के लिए ज़्यादा नमक और कैफीन से बचें',
            'भोजन के बाद गुनगुनी सौंफ की चाय और पश्चिमोत्तानासन',
        ],
    },
};
/**
 * Computes today's cycle guidance from a user's cycle profile.
 */
export function computeCycleGuidance(params) {
    const cycleLengthDays = Math.min(45, Math.max(21, params.cycleLengthDays ?? 28));
    const periodLengthDays = Math.min(8, Math.max(2, params.periodLengthDays ?? 5));
    const startUtc = parseUtcDate(params.lastPeriodDate);
    const now = params.referenceDate ?? new Date();
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const diffDays = Math.floor((todayUtc.getTime() - startUtc.getTime()) / 86400000);
    const normalizedDiff = ((diffDays % cycleLengthDays) + cycleLengthDays) % cycleLengthDays;
    const dayOfCycle = normalizedDiff + 1;
    const phase = resolvePhaseForDay(dayOfCycle, cycleLengthDays, periodLengthDays);
    const daysUntilNextPeriod = cycleLengthDays - dayOfCycle + 1;
    const nextPeriod = new Date(todayUtc.getTime() + daysUntilNextPeriod * 86400000);
    return {
        phase,
        ...PHASE_LIBRARY[phase],
        dayOfCycle,
        cycleLengthDays,
        periodLengthDays,
        nextPeriodDate: formatUtcDate(nextPeriod),
        daysUntilNextPeriod,
        progressPercent: Math.round((dayOfCycle / cycleLengthDays) * 100),
    };
}
/**
 * Generates a 30-day cycle calendar starting from today (or referenceDate).
 */
export function buildCycleCalendar(params) {
    const cycleLengthDays = Math.min(45, Math.max(21, params.cycleLengthDays ?? 28));
    const periodLengthDays = Math.min(8, Math.max(2, params.periodLengthDays ?? 5));
    const daysCount = params.daysCount ?? 28;
    const startUtc = parseUtcDate(params.lastPeriodDate);
    const now = params.referenceDate ?? new Date();
    const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const calendar = [];
    for (let i = 0; i < daysCount; i++) {
        const dayDate = new Date(todayUtc.getTime() + i * 86400000);
        const diffDays = Math.floor((dayDate.getTime() - startUtc.getTime()) / 86400000);
        const normalized = ((diffDays % cycleLengthDays) + cycleLengthDays) % cycleLengthDays;
        const dayOfCycle = normalized + 1;
        calendar.push({
            date: formatUtcDate(dayDate),
            dayOfCycle,
            phase: resolvePhaseForDay(dayOfCycle, cycleLengthDays, periodLengthDays),
            isToday: i === 0,
        });
    }
    return calendar;
}
/**
 * Deterministic PCOD-friendly diet chart engine (used directly and as Gemini fallback).
 */
export function buildDeterministicDietChart(params) {
    const isHi = params.language === 'hi';
    const hasPcod = params.pcodStatus === 'diagnosed' || params.pcodStatus === 'pcos' || params.pcodStatus === 'suspected';
    const charts = isHi
        ? {
            menstrual: {
                morning: 'गुनगुना अजवाइन + अदरक पानी और 4 भीगे बादाम + 2 खजूर',
                breakfast: 'गर्म रागी दलिया या मूंग दाल चीला (पालक के साथ)',
                lunch: 'मूंग दाल खिचड़ी + देसी घी + भुना जीरा दही',
                evening: 'गुड़-तिल लड्डू (छोटा) + तुलसी अदरक चाय',
                dinner: 'लौकी-दाल सूप + 1 ज्वार रोटी + हल्दी दूध (सोने से पहले)',
            },
            follicular: {
                morning: '1 गिलास मेथी दाना पानी + 1 चम्मच भीगी अलसी',
                breakfast: 'अंकुरित मूंग सलाद + पनीर भुर्जी या बेसन चीला',
                lunch: '2 ज्वार रोटी + राजमा/छोले + कचुम्बर सलाद + छाछ',
                evening: 'भुने कद्दू के बीज + 1 अमरूद या सेब',
                dinner: 'ग्रिल्ड पनीर/टोफू + मिक्स वेज खिचड़ी या क्विनोआ',
            },
            ovulation: {
                morning: 'स्पीयरमिंट (पुदीना) हर्बल टी + भीगे अखरोट',
                breakfast: 'ओट्स उपमा (हरी सब्ज़ियाँ और मूंगफली के साथ)',
                lunch: 'ब्राउन राइस + पालक पनीर + गाजर-चुकंदर सलाद',
                evening: 'अनार के दाने + भुना चना',
                dinner: 'मूंग दाल तड़का + हल्की सब्ज़ी + 1 मल्टीग्रेन रोटी',
            },
            luteal: {
                morning: 'दालचीनी-सौंफ गुनगुना पानी + भीगे सूरजमुखी बीज',
                breakfast: 'सब्ज़ी दलिया + 1 उबला अंडा या सोया/पनीर कटलेट',
                lunch: 'बाजरा/ज्वार रोटी + तूर दाल + भिंडी/तोरई + सलाद',
                evening: 'भुने मखाने + 1 टुकड़ा 70% डार्क चॉकलेट',
                dinner: 'गर्म वेजिटेबल सूप + हल्की दाल + सलाद (सोने से 2 घंटे पहले)',
            },
        }
        : {
            menstrual: {
                morning: 'Warm ajwain + grated ginger infusion, 4 soaked almonds & 2 dates',
                breakfast: 'Warm ragi porridge or spinach moong dal chilla',
                lunch: 'Moong dal khichdi with 1 tsp ghee & jeera buttermilk',
                evening: 'Warm tulsi-ginger tea + 1 small sesame-jaggery bite',
                dinner: 'Bottle-gourd (lauki) & lentil soup + 1 jowar roti + turmeric warm milk',
            },
            follicular: {
                morning: 'Soaked methi (fenugreek) water + 1 tbsp ground flaxseed',
                breakfast: 'Sprouted moong bowl + paneer bhurji or besan chilla',
                lunch: '2 jowar rotis + rajma/chana + cucumber-tomato salad + chaas',
                evening: '1 tbsp pumpkin seeds + 1 guava or apple',
                dinner: 'Stir-fried tofu/paneer + colorful sautéed veggies + light dal',
            },
            ovulation: {
                morning: 'Spearmint herbal tea (supports PCOD androgen balance) + 2 walnuts',
                breakfast: 'Vegetable oats upma with roasted peanuts & curry leaves',
                lunch: 'Small portion brown rice + palak paneer + beetroot-carrot salad',
                evening: 'Fresh pomegranate bowl + roasted kala chana',
                dinner: 'Yellow moong dal + seasonal sabzi + 1 multigrain phulka',
            },
            luteal: {
                morning: 'Warm cinnamon-fennel water + 1 tbsp sunflower & sesame seeds',
                breakfast: 'Savory vegetable daliya + grilled paneer or boiled eggs',
                lunch: 'Bajra/jowar roti + toor dal + bhindi/tori + leafy greens',
                evening: 'Roasted makhana + 1 square 70% dark chocolate for PMS cravings',
                dinner: 'Light vegetable lentil soup + steamed greens 2 hours before sleep',
            },
        };
    return {
        cyclePhase: params.phase,
        language: params.language,
        pcodNote: isHi
            ? hasPcod
                ? 'PCOD अनुकूलन सक्रिय: लो-GI मिलेट्स, प्रोटीन और एंटी-इंफ्लेमेटरी मसाले शामिल किए गए हैं।'
                : 'संतुलित हार्मोनल पोषण चार्ट।'
            : hasPcod
                ? 'PCOD-adapted plan: prioritized low-GI millets, steady protein, and anti-inflammatory spices.'
                : 'Balanced cycle-synced nutrition plan.',
        meals: charts[params.phase],
        hydrationTip: isHi
            ? 'दिन भर 2.5 लीटर गुनगुना या सामान्य पानी पिएं; मीठे पेय से बचें।'
            : 'Aim for 2.5L water across the day; pair carbs with protein or healthy fats.',
        disclaimer: isHi
            ? `${MEDICAL_DISCLAIMER_HI}\n(${MEDICAL_DISCLAIMER_EN})`
            : MEDICAL_DISCLAIMER_EN,
    };
}
/**
 * Deterministic rules-based coach response used whenever Gemini is unconfigured, offline, or rate-limited.
 */
export function buildDeterministicCoachReply(params) {
    const lower = params.message.toLowerCase();
    const guidance = PHASE_LIBRARY[params.phase];
    const isHi = params.language === 'hi' || /[\u0900-\u097F]/.test(params.message);
    const wantsCramp = lower.includes('cramp') ||
        lower.includes('pain') ||
        lower.includes('dard') ||
        lower.includes('दर्द') ||
        lower.includes('ऐंठन');
    const wantsDiet = lower.includes('diet') ||
        lower.includes('food') ||
        lower.includes('eat') ||
        lower.includes('khana') ||
        lower.includes('डाइट') ||
        lower.includes('खाना') ||
        lower.includes('आहार');
    const lines = [];
    if (isHi) {
        lines.push(`**${guidance.labelHi}** — आपकी वर्तमान स्थिति के अनुसार सुरक्षित सुझाव (ऑफ़लाइन वेलनेस इंजन):`);
        if (wantsCramp) {
            lines.push('\n**क्रैम्प रिलीफ़ रूटीन:**');
            guidance.crampReliefHi.forEach((item) => lines.push(`- ${item}`));
        }
        else if (wantsDiet) {
            const chart = buildDeterministicDietChart({
                phase: params.phase,
                language: 'hi',
                pcodStatus: params.pcodStatus,
            });
            lines.push(`\n**${chart.pcodNote}**`);
            lines.push(`- सुबह: ${chart.meals.morning}`);
            lines.push(`- नाश्ता: ${chart.meals.breakfast}`);
            lines.push(`- दोपहर: ${chart.meals.lunch}`);
            lines.push(`- शाम: ${chart.meals.evening}`);
            lines.push(`- रात: ${chart.meals.dinner}`);
        }
        else {
            lines.push(`\n**अनुशंसित वर्कआउट (${guidance.workoutTitleHi}):**`);
            guidance.workoutRoutineHi.forEach((item) => lines.push(`- ${item}`));
            lines.push('\n**आहार फोकस:**');
            guidance.dietFocusHi.slice(0, 2).forEach((item) => lines.push(`- ${item}`));
        }
        lines.push(`\n_${MEDICAL_DISCLAIMER_HI}_`);
        lines.push(`_${MEDICAL_DISCLAIMER_EN}_`);
    }
    else {
        lines.push(`**${guidance.labelEn}** — Safe guidance tailored to your cycle (Offline Rules Engine):`);
        if (wantsCramp) {
            lines.push('\n**Cramp-Relief Routine:**');
            guidance.crampReliefEn.forEach((item) => lines.push(`- ${item}`));
            lines.push('\n**Gentle Movement:**');
            guidance.workoutRoutineEn.slice(0, 2).forEach((item) => lines.push(`- ${item}`));
        }
        else if (wantsDiet) {
            const chart = buildDeterministicDietChart({
                phase: params.phase,
                language: 'en',
                pcodStatus: params.pcodStatus,
            });
            lines.push(`\n**${chart.pcodNote}**`);
            lines.push(`- Morning: ${chart.meals.morning}`);
            lines.push(`- Breakfast: ${chart.meals.breakfast}`);
            lines.push(`- Lunch: ${chart.meals.lunch}`);
            lines.push(`- Evening: ${chart.meals.evening}`);
            lines.push(`- Dinner: ${chart.meals.dinner}`);
        }
        else {
            lines.push(`\n**Workout Focus — ${guidance.workoutTitleEn}:**`);
            guidance.workoutRoutineEn.forEach((item) => lines.push(`- ${item}`));
            lines.push('\n**PCOD & Nutrition Focus:**');
            guidance.dietFocusEn.forEach((item) => lines.push(`- ${item}`));
        }
        lines.push(`\n_${MEDICAL_DISCLAIMER_EN}_`);
    }
    return lines.join('\n');
}
//# sourceMappingURL=cycleEngine.js.map