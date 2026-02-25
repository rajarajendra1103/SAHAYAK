import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Play, CheckCircle, XCircle, Trophy, RotateCcw,
    User, Hash, BookOpen, Award, Timer, Languages, ArrowLeft, ArrowRight, Star,
    LayoutDashboard, History, BarChart2, TrendingUp, ChevronLeft, Sparkles, Brain
} from 'lucide-react';

// Custom hook for local storage
const useLocalStorage = (key, initialValue) => {
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            return initialValue;
        }
    });
    const setValue = (value) => {
        try {
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            window.localStorage.setItem(key, JSON.stringify(valueToStore));
        } catch (error) { }
    };
    return [storedValue, setValue];
};

// ── UI Localization ──────────────────────────────────────────────
const UI_STRINGS = {
    en: {
        title: 'Spelling Test',
        subtitle: 'Fill-the-blanks spelling exam for students',
        regTitle: 'Student Registration',
        classLabel: 'Class',
        nameLabel: 'Student Name',
        rollLabel: 'Roll Number',
        langLabel: 'Language',
        startBtn: 'Start Exam',
        dashboardBtn: 'View Progress Dashboard',
        hint: 'Hint',
        submit: 'Submit',
        correct: 'Correct! ✨',
        incorrect: 'Incorrect',
        correctSpelling: 'Correct spelling',
        next: 'Next Question',
        scoreLabel: 'Score',
        gradeLabel: 'Grade',
        timeLabel: 'Time',
        restart: 'Take Again',
        print: 'Print Result',
        back: 'Back to Register',
        aiLabel: 'AI Topic (Optional)',
        aiPlaceholder: 'e.g. Animals, Space, Nature...',
        aiGenerate: 'AI Generate Questions'
    },
    hi: {
        title: 'वर्तनी परीक्षण',
        subtitle: 'छात्रों के लिए रिक्त स्थान भरें वर्तनी परीक्षा',
        regTitle: 'छात्र पंजीकरण',
        classLabel: 'कक्षा',
        nameLabel: 'छात्र का नाम',
        rollLabel: 'अनुक्रमांक',
        langLabel: 'भाषा',
        startBtn: 'परीक्षा शुरू करें',
        dashboardBtn: 'प्रगति डैशबोर्ड देखें',
        hint: 'संकेत',
        submit: 'जमा करें',
        correct: 'सही! ✨',
        incorrect: 'गलत',
        correctSpelling: 'सही वर्तनी',
        next: 'अगला प्रश्न',
        scoreLabel: 'अंक',
        gradeLabel: 'ग्रेड',
        timeLabel: 'समय',
        restart: 'फिर से प्रयास करें',
        print: 'परिणाम प्रिंट करें',
        back: 'पंजीकरण पर वापस',
        aiLabel: 'AI विषय (वैकल्पिक)',
        aiPlaceholder: 'जैसे: जानवर, अंतरिक्ष, प्रकृति...',
        aiGenerate: 'AI प्रश्न उत्पन्न करें'
    },
    te: {
        title: 'స్పెల్లింగ్ టెస్ట్',
        subtitle: 'విద్యార్థుల కోసం ఖాళీలను పూరించండి స్పెల్లింగ్ పరీక్ష',
        regTitle: 'విద్యార్థి రిజిస్ట్రేషన్',
        classLabel: 'తరగతి',
        nameLabel: 'విద్యార్థి పేరు',
        rollLabel: 'రోల్ నంబర్',
        langLabel: 'భాష',
        startBtn: 'పరీక్షను ప్రారంభించండి',
        dashboardBtn: 'ప్రగతి డాష్‌బోర్డ్ చూడండి',
        hint: 'సూచన',
        submit: 'సమర్పించు',
        correct: 'సరైనది! ✨',
        incorrect: 'తప్పు',
        correctSpelling: 'సరైన స్పెల్లింగ్',
        next: 'తదుపరి ప్రశ్న',
        scoreLabel: 'స్కోర్',
        gradeLabel: 'గ్రేడ్',
        timeLabel: 'సమయం',
        restart: 'మళ్ళీ చేయండి',
        print: 'ప్రింట్ రిజల్ట్',
        back: 'రిజిస్ట్రేషన్‌కు తిరిగి',
        aiLabel: 'AI టాపిక్ (ఐచ్ఛికం)',
        aiPlaceholder: 'ఉదా: జంతువులు, అంతరిక్షం, ప్రకృతి...',
        aiGenerate: 'AI ప్రశ్నలను రూపొందించండి'
    }
};

const getUI = (lang, key) => {
    return (UI_STRINGS[lang] && UI_STRINGS[lang][key]) || UI_STRINGS['en'][key];
};

// ── AI Master Topic Bank (Mocking LLM) ──────────────────────────
const AI_TOPIC_BANK = {
    animals: {
        en: [
            { word: 'ELEPHANT', hint: 'Large animal with a trunk' },
            { word: 'GIRAFFE', hint: 'Animal with a very long neck' },
            { word: 'KANGAROO', hint: 'Hopping animal from Australia' },
            { word: 'CROCODILE', hint: 'Large reptile with many teeth' },
            { word: 'PENGUIN', hint: 'Flightless bird in the snow' }
        ],
        hi: [
            { word: 'हाथी', hint: 'सूंड वाला बड़ा जानवर' },
            { word: 'शेर', hint: 'जंगल का राजा' },
            { word: 'बंदर', hint: 'पेड़ों पर कूदने वाला' },
            { word: 'मोर', hint: 'भारत का राष्ट्रीय पक्षी' },
            { word: 'कुत्ता', hint: 'वफादार जानवर' }
        ],
        te: [
            { word: 'ఏనుగు', hint: 'తుండం ఉన్నపెద్ద జంతువు' },
            { word: 'సింహం', hint: 'అడవికి రాజు' },
            { word: 'నెమలి', hint: 'భారత జాతీయ పక్షి' },
            { word: 'కోతి', hint: 'చెట్లపై గెంతే జంతువు' },
            { word: 'కుక్క', hint: 'విశ్వాసం ఉన్న జంతువు' }
        ]
    },
    nature: {
        en: [
            { word: 'MOUNTAIN', hint: 'Very high land formation' },
            { word: 'WATERFALL', hint: 'Water falling from a height' },
            { word: 'RAINBOW', hint: 'Seven colors in the sky' },
            { word: 'OCEAN', hint: 'Very large body of salt water' },
            { word: 'FOREST', hint: 'Area covered with many trees' }
        ],
        hi: [
            { word: 'पहाड़', hint: 'बहुत ऊँची ज़मीन' },
            { word: 'नदी', hint: 'बहता हुआ पानी' },
            { word: 'जंगल', hint: 'पेड़ों से भरा क्षेत्र' },
            { word: 'बादल', hint: 'आसमान में सफेद रुई जैसे' },
            { word: 'फूल', hint: 'पेड़ों पर खिलने वाला रंगीन' }
        ],
        te: [
            { word: 'పర్వతం', hint: 'చాలా ఎత్తైన ప్రాంతం' },
            { word: 'నది', hint: 'ప్రవహించే నీరు' },
            { word: 'అడవి', hint: 'చెట్లతో నిండిన ప్రాంతం' },
            { word: 'మేఘం', hint: 'ఆకాశంలో ఉండేది' },
            { word: 'పువ్వు', hint: 'మొక్కలకు పూసేది' }
        ]
    }
};

// ── Language-specific word banks ──────────────────────────────────
const WORD_BANKS = {
    en: {
        label: 'English',
        words: [
            { word: 'BEAUTIFUL', hint: 'Very pleasing to look at' },
            { word: 'ELEPHANT', hint: 'Large animal with a trunk' },
            { word: 'LIBRARY', hint: 'Place where you borrow books' },
            { word: 'BUTTERFLY', hint: 'Insect with colorful wings' },
            { word: 'TEMPERATURE', hint: 'Measure of how hot or cold something is' },
            { word: 'WONDERFUL', hint: 'Something amazing or great' },
            { word: 'CALENDAR', hint: 'Shows dates and months of the year' },
            { word: 'DICTIONARY', hint: 'Book of word meanings' },
            { word: 'GEOGRAPHY', hint: 'Study of Earth and its features' },
            { word: 'KNOWLEDGE', hint: 'Facts and information learned' },
            { word: 'VEGETABLE', hint: 'Healthy food from plants' },
            { word: 'UMBRELLA', hint: 'Protects you from rain' },
            { word: 'SURPRISE', hint: 'Something unexpected' },
            { word: 'CHOCOLATE', hint: 'Sweet brown candy treat' },
            { word: 'DINOSAUR', hint: 'Extinct giant reptile' },
        ],
    },
    hi: {
        label: 'Hindi',
        words: [
            { word: 'विद्यालय', hint: 'शिक्षा प्राप्त करने का स्थान' },
            { word: 'पुस्तक', hint: 'पढ़ने के लिए सामग्री' },
            { word: 'पर्यावरण', hint: 'हमारे आसपास का वातावरण' },
            { word: 'शिक्षक', hint: 'ज्ञान देने वाला व्यक्ति' },
            { word: 'प्रकृति', hint: 'पेड़, पौधे और जीव-जंतु' },
            { word: 'नमस्ते', hint: 'अभिवादन करने का तरीका' },
            { word: 'सूरज', hint: 'दिन में रोशनी देने वाला' },
            { word: 'आम', hint: 'फलों का राजा' },
            { word: 'कमल', hint: 'भारत का राष्ट्रीय फूल' },
            { word: 'घर', hint: 'रहने का स्थान' },
            { word: 'पानी', hint: 'पीने के लिए जरूरी तरल' },
        ],
    },
    ta: {
        label: 'Tamil',
        words: [
            { word: 'பள்ளி', hint: 'கல்வி கற்கும் இடம்' },
            { word: 'நூல்', hint: 'வாசிக்க உதவும் பொருள்' },
            { word: 'அறிவியல்', hint: 'இயற்கை பற்றிய அறிவு' },
            { word: 'கணிதம்', hint: 'எண்களைப் பற்றிய பாடம்' },
            { word: 'இயற்கை', hint: 'செடி கொடிகள் நிறைந்த சூழல்' },
            { word: 'கல்வி', hint: 'அறிவை வளர்க்கும் முறை' },
            { word: 'உலகம்', hint: 'நாம் வாழும் பூமி' },
            { word: 'மரம்', hint: 'ஆக்சிஜன் தரும் தாவரம்' },
        ],
    },
    te: {
        label: 'Telugu',
        words: [
            { word: 'బడి', hint: 'చదువుకునే ప్రదేశం' },
            { word: 'పుస్తకం', hint: 'చదువుకోవడానికి అవసరమైనది' },
            { word: 'విజ్ఞానం', hint: 'తెలివితేటలు మరియు జ్ఞానం' },
            { word: 'గణితం', hint: 'సంఖ్యలకు సంబంధించిన చదువు' },
            { word: 'ప్రకృతి', hint: 'చుట్టూ ఉన్న చెట్లు మరియు కొండలు' },
            { word: 'అమ్మ', hint: 'జన్మనిచ్చిన దేవత' },
            { word: 'పండు', hint: 'తినడానికి తీపిగా ఉండేది' },
            { word: 'ఆకాశం', hint: 'నీలి రంగులో పైన ఉండేది' },
            { word: 'సూర్యుడు', hint: 'పగలు వెలుతురునిచ్చేవాడు' },
            { word: 'నమస్కారం', hint: 'మర్యాదగా పలికే మాట' },
            { word: 'నీరు', hint: 'తాగడానికి అవసరమైనది' },
            { word: 'దేశం', hint: 'మనం నివసించే ప్రాంతం' },
        ],
    },
    kn: {
        label: 'Kannada',
        words: [
            { word: 'ಶಾಲೆ', hint: 'ಕಲಿಯುವ ಸ್ಥಳ' },
            { word: 'ಪುಸ್ತಕ', hint: 'ಓದಲು ಬೇಕಾದ ವಸ್ತು' },
            { word: 'ವಿಜ್ಞಾನ', hint: 'ಪ್ರಕೃತಿಯ ಅರಿವು' },
            { word: 'ಗಣಿತ', hint: 'ಸಂಖ್ಯಗಳ ಪಾಠ' },
            { word: 'ಪ್ರಕೃತಿ', hint: 'ಗಿಡಮರಗಳ ಪರಿಸರ' },
            { word: 'ಶಿಕ್ಷಣ', hint: 'ತಿಳುವಳಿಕೆ ನೀಡುವ ವಿದ್ಯಾ' },
            { word: 'ಜಗತ್ತು', hint: 'ನಾವು ಇರುವ ಭೂಮಿ' },
            { word: 'ಮರ', hint: 'ನೆರಳು ಕೊಡುವ ಗಿಡ' },
        ],
    },
    ml: {
        label: 'Malayalam',
        words: [
            { word: 'വിദ്യാലയം', hint: 'പഠിക്കുന്ന സ്ഥലം' },
            { word: 'പുസ്തകം', hint: 'വായിക്കാൻ ഉള്ളത്' },
            { word: 'ശാസ്ത്രം', hint: 'അറിവിന്റെ മേഖല' },
            { word: 'കണക്ക്', hint: 'അക്കങ്ങളുടെ കളി' },
            { word: 'പ്രകൃതി', hint: 'നമുക്ക് ചുറ്റുമുള്ള ലോകം' },
            { word: 'വിദ്യാഭ്യാസം', hint: 'അറിവ് നേടൽ' },
        ],
    },
    bn: {
        label: 'Bengali',
        words: [
            { word: 'বিদ্যালয়', hint: 'যেখানে আমরা শিখি' },
            { word: 'বই', hint: 'পড়ার জন্য প্রয়োজনীয়' },
            { word: 'বিজ্ঞান', hint: 'পৃথিবীর রহস্যের পাঠ' },
            { word: 'গণিত', hint: 'সংখ্যার হিসাব' },
            { word: 'প্রকৃতি', hint: 'গাছপালা ও চারপাশ' },
            { word: 'শিক্ষা', hint: 'মানুষ গড়ার পদ্ধতি' },
        ],
    },
    mr: {
        label: 'Marathi',
        words: [
            { word: 'शाळा', hint: 'शिकण्याचे ठिकाण' },
            { word: 'पुस्तक', hint: 'वाचनाचे साधन' },
            { word: 'विज्ञान', hint: 'सृष्टीचा अभ्यास' },
            { word: 'गणित', hint: 'अंकांचे शास्त्र' },
        ],
    },
};

// ── Keyboard Definitions ──────────────────────────────────────────
// For Indian languages, we include Matras (vowel signs) and common conjuncts (Vattulu in Telugu)
const KEYBOARDS = {
    en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
    hi: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं अः क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह ా ి ీ ు ూ ృ ె ే ై ొ ో ౌ ్ ం ః ़'.split(' '),
    te: [
        // Achulu (Vowels)
        'అ', 'ఆ', 'ఇ', 'ఈ', 'ఉ', 'ఊ', 'ఋ', 'ఎ', 'ఏ', 'ఐ', 'ఒ', 'ఓ', 'ఔ', 'అం', 'అః',
        // Hallulu (Consonants)
        'క', 'ఖ', 'గ', 'ఘ', 'ఙ', 'చ', 'ఛ', 'జ', 'ఝ', 'ఞ', 'ట', 'ఠ', 'డ', 'ఢ', 'ణ', 'త', 'థ', 'ద', 'ధ', 'న', 'ప', 'ఫ', 'బ', 'భ', 'మ', 'య', 'ర', 'ల', 'వ', 'శ', 'ష', 'స', 'హ', 'ళ', 'క్ష', 'ఱ',
        // Gunintalu (Vowel Signs/Matras)
        'ా', 'ి', 'ీ', 'ు', 'ూ', 'ృ', 'ె', 'ే', 'ై', 'ొ', 'ో', 'ౌ', 'ం', 'ః', '్',
        // Common Vattulu (Conjunct Symbols for Spelling)
        'క్క', 'క్త', 'క్ష', 'గ్గ', 'గ్ర', 'చ్చ', 'జ్జ', 'జ్ఞ', 'ట్ట', 'డ్డ', 'త్త', 'త్ర', 'ద్ద', 'ద్ధ', 'ద్వ', 'న్న', 'ప్ప', 'బ్బ', 'మ్మ', 'య్య', 'ర్ర', 'ల్ల', 'వ్వ', 'శ్శ', 'స్స', 'హ్హ', 'ళ్ళ', 'ష్ట', 'ప్ర'
    ],
    ta: 'அ ஆ இ ஈ உ ஊ எ ஏ ஐ ஒ ஓ ஔ க ங ச ஞ ட ண த ந ப ம ய ர ல వ ழ ள ற ன ா ி ீ ு ூ ெ ே ை ொ ோ ௌ ்'.split(' '),
    kn: 'ಅ ಆ ಇ ಈ ಉ ಊ ಋ ಎ ಏ ಐ ಒ ಓ ಔ ಅಂ ಅಃ ಕ ಖ ಗ ಘ ಙ ಚ ಛ ಜ ಝ ಞ ಟ ಠ ಡ ಢ ಣ ತ ಥ ದ ಧ ನ ಪ ಫ ಬ ಭ ಮ ಯ ರ ಲ ವ ಶ ಷ ಸ ಹ ಳ ಾ ಿ ೀ ು ೂ ೃ ೆ ೇ ೈ ೊ ೋ ೌ ್'.split(' '),
    ml: 'അ ആ ഇ ഈ ഉ ഊ ഋ എ ഏ ഐ ഒ ഓ ഔ അം അഃ ക ഖ ഗ ഘ ങ ച ഛ ജ ഝ ഞ ട ഠ డ ഢ ണ ത ഥ ദ ധ ന പ ഫ ബ ഭ മ യ ര ല വ ശ ഷ സ ഹ ള ഴ റ ാ ി ీ ു ೂ ൃ െ േ ൈ ൊ ോ ൌ ്'.split(' '),
    bn: 'অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ด ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল ব শ ষ স হ ા ി ీ ু ూ ৃ ে ৈ ো ৌ ্'.split(' '),
    mr: 'अ आ इ ई उ ऊ ऋ ए ऐ ओ औ अं अः क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह ़ ा ి ీ ు ూ ృ ౄ ె ే ై ొ ో ౌ ్'.split(' '),
};

const getCharacters = (str) => {
    if (Intl.Segmenter) {
        const segmenter = new Intl.Segmenter('und', { granularity: 'grapheme' });
        return [...segmenter.segment(str)].map(s => s.segment);
    }
    return str.split('');
};

const generateQuestions = (langCode, count = 10, aiTheme = null) => {
    let baseWords = [];

    if (aiTheme && AI_TOPIC_BANK[aiTheme.toLowerCase()]) {
        baseWords = AI_TOPIC_BANK[aiTheme.toLowerCase()][langCode] || AI_TOPIC_BANK[aiTheme.toLowerCase()]['en'];
    } else {
        const bank = WORD_BANKS[langCode] || WORD_BANKS['en'];
        baseWords = bank.words;
    }

    const shuffled = [...baseWords].sort(() => Math.random() - 0.5).slice(0, count);

    return shuffled.map((item, idx) => {
        const word = item.word.toUpperCase();
        const letters = getCharacters(word);
        const blankCount = Math.max(1, Math.floor(letters.length * (0.3 + Math.random() * 0.2)));
        const indices = new Set();
        while (indices.size < blankCount) {
            indices.add(Math.floor(Math.random() * letters.length));
        }

        const display = letters.map((ch, i) => indices.has(i) ? '_' : ch);
        const blanks = [...indices].sort((a, b) => a - b).map(i => ({ index: i, correct: letters[i], answer: '' }));

        return {
            id: idx,
            word,
            hint: item.hint,
            display,
            blanks,
            answered: false,
            isCorrect: false,
        };
    });
};

// ── Virtual Keyboard (Static Layout) ──────────────────────────
const VirtualKeyboard = ({ lang, onKey }) => {
    const keys = KEYBOARDS[lang] || KEYBOARDS['en'];

    return (
        <div style={{
            marginTop: '2rem', display: 'flex', flexWrap: 'wrap',
            justifyContent: 'center', gap: '6px', padding: '1rem',
            background: 'rgba(255,255,255,0.4)', borderRadius: '20px',
            border: '1px solid rgba(255,255,255,0.5)', backdropFilter: 'blur(10px)',
            maxWidth: '100%', overflow: 'hidden'
        }}>
            <div style={{
                display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
                gap: '6px', maxHeight: '250px', overflowY: 'auto', padding: '5px'
            }}>
                {keys.map(k => (
                    <motion.button
                        key={k}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onKey(k)}
                        style={{
                            minWidth: '40px', minHeight: '40px', padding: '8px',
                            borderRadius: '10px', border: '1px solid #e2e8f0',
                            background: 'white', fontWeight: '800', fontSize: '1.1rem',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)', cursor: 'pointer',
                            color: 'var(--primary)', display: 'flex', alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        {k}
                    </motion.button>
                ))}
            </div>
            <div style={{ width: '100%', borderTop: '1px solid rgba(0,0,0,0.05)', marginTop: '10px', paddingTop: '10px', display: 'flex', justifyContent: 'center' }}>
                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onKey('BACK')}
                    style={{
                        padding: '12px 24px', borderRadius: '12px', border: '1px solid #fee2e2',
                        background: '#fef2f2', fontWeight: '700', fontSize: '0.9rem',
                        color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                >
                    DELETE
                </motion.button>
            </div>
        </div>
    );
};

const AVAILABLE_LANGS = Object.entries(WORD_BANKS).map(([code, val]) => ({ code, label: val.label }));

const LiveTest = () => {
    const navigate = useNavigate();
    const [phase, setPhase] = useState('register');
    const [studentName, setStudentName] = useState('');
    const [rollNo, setRollNo] = useState('');
    const [studentClass, setStudentClass] = useState('');
    const [selectedLang, setSelectedLang] = useState('en');
    const [aiTopic, setAiTopic] = useState('');
    const [isAiGenerating, setIsAiGenerating] = useState(false);
    const [questions, setQuestions] = useState([]);
    const [currentQ, setCurrentQ] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [score, setScore] = useState(0);
    const [totalTime, setTotalTime] = useState(0);
    const [activeBlank, setActiveBlank] = useState(0);
    const [resultsHistory, setResultsHistory] = useLocalStorage('sahayak_spelling_history', []);

    const timerRef = useRef(null);
    const inputRefs = useRef([]);

    useEffect(() => {
        if (phase === 'exam') {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(timerRef.current);
    }, [phase]);

    const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    const handleStart = (useAi = false) => {
        if (!studentName.trim() || !rollNo.trim() || !studentClass) {
            alert('Please fill all student details');
            return;
        }

        if (useAi && aiTopic.trim()) {
            setIsAiGenerating(true);
            setTimeout(() => {
                const qs = generateQuestions(selectedLang, 10, aiTopic);
                setQuestions(qs);
                setCurrentQ(0);
                setScore(0);
                setTimeLeft(0);
                setIsAiGenerating(false);
                setPhase('exam');
            }, 1500);
        } else {
            const qs = generateQuestions(selectedLang, 10);
            setQuestions(qs);
            setCurrentQ(0);
            setScore(0);
            setTimeLeft(0);
            setPhase('exam');
        }
    };

    const handleSubmitWord = () => {
        const updated = [...questions];
        const q = updated[currentQ];
        const allCorrect = q.blanks.every(b => b.answer === b.correct);
        q.answered = true;
        q.isCorrect = allCorrect;
        if (allCorrect) setScore(prev => prev + 1);
        setQuestions(updated);

        setTimeout(() => {
            if (currentQ < questions.length - 1) {
                setCurrentQ(currentQ + 1);
                setActiveBlank(0);
            } else {
                clearInterval(timerRef.current);
                setTotalTime(timeLeft);
                setPhase('results');
                const result = {
                    id: Date.now(),
                    studentName,
                    rollNo,
                    studentClass,
                    lang: selectedLang,
                    score: allCorrect ? score + 1 : score,
                    total: questions.length,
                    time: timeLeft,
                    date: new Date().toISOString()
                };
                setResultsHistory([result, ...resultsHistory]);
            }
        }, 800);
    };

    const handleKeyClick = (key) => {
        if (questions[currentQ].answered) return;
        const updated = [...questions];
        const q = updated[currentQ];

        if (key === 'BACK') {
            q.blanks[activeBlank].answer = '';
        } else {
            q.blanks[activeBlank].answer = key;
            if (activeBlank < q.blanks.length - 1) {
                setActiveBlank(prev => prev + 1);
            }
        }
        setQuestions(updated);
    };

    const handleRestart = () => {
        setPhase('register');
        setQuestions([]);
        setCurrentQ(0);
        setScore(0);
        setTimeLeft(0);
    };

    const currentQuestion = questions[currentQ];

    // ── REGISTER PHASE ───────────────────────────────────────────
    if (phase === 'register') {
        return (
            <div style={{ maxWidth: '700px', margin: '0 auto', paddingBottom: '5rem' }}>
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'flex-start' }}>
                    <button
                        onClick={() => navigate('/')}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                        <ArrowLeft size={20} /> Back to Home
                    </button>
                </div>

                <header style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>🔤 {getUI(selectedLang, 'title')}</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>{getUI(selectedLang, 'subtitle')}</p>
                </header>

                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="glass-card" style={{ padding: '2.5rem' }}
                >
                    <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <User size={22} /> {getUI(selectedLang, 'regTitle')}
                    </h3>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', fontWeight: '700' }}>{getUI(selectedLang, 'classLabel')}</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
                                <button
                                    key={c}
                                    onClick={() => setStudentClass(c)}
                                    style={{
                                        padding: '12px', borderRadius: '10px', border: '1.5px solid #e2e8f0',
                                        background: studentClass === c ? 'var(--primary)' : 'white',
                                        color: studentClass === c ? 'white' : '#1e293b',
                                        cursor: 'pointer', fontWeight: '700', fontSize: '1rem',
                                        transition: 'all 0.2s',
                                        boxShadow: studentClass === c ? '0 4px 12px rgba(99,102,241,0.3)' : 'none'
                                    }}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '700' }}>{getUI(selectedLang, 'nameLabel')}</label>
                        <input
                            type="text"
                            placeholder="Enter full name"
                            value={studentName}
                            onChange={e => setStudentName(e.target.value)}
                            style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '1rem' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '700' }}>{getUI(selectedLang, 'rollLabel')}</label>
                        <input
                            type="text"
                            placeholder="Enter roll number"
                            value={rollNo}
                            onChange={e => setRollNo(e.target.value)}
                            style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '1rem' }}
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.8rem', fontSize: '0.9rem', fontWeight: '700' }}>
                            <Languages size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                            {getUI(selectedLang, 'langLabel')}
                        </label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {AVAILABLE_LANGS.map(lang => (
                                <button
                                    key={lang.code}
                                    onClick={() => setSelectedLang(lang.code)}
                                    style={{
                                        padding: '8px 18px', borderRadius: '30px', border: 'none', cursor: 'pointer',
                                        fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s',
                                        background: selectedLang === lang.code ? 'var(--primary)' : '#f1f5f9',
                                        color: selectedLang === lang.code ? 'white' : '#64748b',
                                        boxShadow: selectedLang === lang.code ? '0 2px 8px rgba(99,102,241,0.3)' : 'none'
                                    }}
                                >
                                    {lang.code === 'en' ? '🇬🇧' : '🇮🇳'} {lang.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* AI Section */}
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '15px', border: '1px dashed var(--primary)' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: '700', color: 'var(--primary)' }}>
                            <Sparkles size={18} /> {getUI(selectedLang, 'aiLabel')}
                        </label>
                        <select
                            value={aiTopic}
                            onChange={e => setAiTopic(e.target.value)}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1.5px solid #e2e8f0', background: 'white', marginBottom: '15px' }}
                        >
                            <option value="">Standard Bank (Default)</option>
                            <option value="animals">Animals (AI)</option>
                            <option value="nature">Nature (AI)</option>
                        </select>
                        <button
                            onClick={() => handleStart(true)}
                            disabled={!aiTopic || !studentName.trim() || isAiGenerating}
                            style={{
                                width: '100%', padding: '12px', borderRadius: '10px', border: 'none',
                                background: aiTopic ? 'var(--primary)' : '#cbd5e1', color: 'white', fontWeight: '700',
                                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }}
                        >
                            {isAiGenerating ? <RotateCcw className="animate-spin" size={20} /> : <Brain size={20} />}
                            {getUI(selectedLang, 'aiGenerate')}
                        </button>
                    </div>

                    <button
                        onClick={() => handleStart(false)}
                        disabled={!studentName.trim() || !rollNo.trim() || !studentClass || isAiGenerating}
                        style={{
                            width: '100%', padding: '16px', borderRadius: '14px', border: 'none',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white',
                            fontSize: '1.1rem', fontWeight: '700', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                            opacity: (!studentName.trim() || !rollNo.trim() || !studentClass) ? 0.5 : 1,
                            transition: 'opacity 0.3s',
                            boxShadow: '0 6px 20px rgba(99,102,241,0.35)'
                        }}
                    >
                        <Play size={22} fill="white" /> {getUI(selectedLang, 'startBtn')}
                    </button>

                    <button
                        onClick={() => setPhase('dashboard')}
                        style={{
                            width: '100%', marginTop: '1rem', padding: '14px', borderRadius: '12px', border: '1.5px solid #e2e8f0',
                            background: 'white', color: '#64748b', fontSize: '0.95rem', fontWeight: '600', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                        }}
                    >
                        <LayoutDashboard size={18} /> {getUI(selectedLang, 'dashboardBtn')}
                    </button>
                </motion.div>
            </div>
        );
    }

    // ── DASHBOARD PHASE ──────────────────────────────────────────
    if (phase === 'dashboard') {
        const stats = {
            totalTests: resultsHistory.length,
            avgScore: resultsHistory.length ? Math.round(resultsHistory.reduce((acc, r) => acc + (r.score / r.total), 0) / resultsHistory.length * 100) : 0,
            bestRoll: resultsHistory.length ? [...resultsHistory].sort((a, b) => b.score - a.score)[0].studentName : 'N/A'
        };

        return (
            <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '5rem' }}>
                <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                    <button onClick={() => setPhase('register')} className="glass-card" style={{ padding: '10px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-gradient" style={{ fontSize: '2.5rem' }}>Progress Dashboard</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Student performance analysis</p>
                    </div>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', background: 'var(--pastel-blue)' }}>
                        <History size={30} color="var(--primary)" style={{ marginBottom: '8px' }} />
                        <h4 style={{ color: '#64748b', margin: 0, fontSize: '0.8rem' }}>Total Tests</h4>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>{stats.totalTests}</h2>
                    </div>
                    <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', background: 'var(--pastel-green)' }}>
                        <TrendingUp size={30} color="#10b981" style={{ marginBottom: '8px' }} />
                        <h4 style={{ color: '#64748b', margin: 0, fontSize: '0.8rem' }}>Avg. Accuracy</h4>
                        <h2 style={{ fontSize: '2rem', margin: '5px 0' }}>{stats.totalTests ? stats.avgScore : 0}%</h2>
                    </div>
                    <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', background: 'var(--pastel-orange)' }}>
                        <Award size={30} color="#f59e0b" style={{ marginBottom: '8px' }} />
                        <h4 style={{ color: '#64748b', margin: 0, fontSize: '0.8rem' }}>Top Student</h4>
                        <h2 style={{ fontSize: '1.5rem', margin: '5px 0' }}>{stats.bestRoll}</h2>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <History size={20} /> Recent Results
                    </h3>
                    {resultsHistory.length > 0 ? (
                        <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '1rem' }}>
                            {resultsHistory.map(res => (
                                <div key={res.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '15px',
                                    padding: '1rem', background: 'white', borderRadius: '15px',
                                    border: '1px solid #f1f5f9', marginBottom: '12px'
                                }}>
                                    <div style={{ width: '45px', height: '45px', borderRadius: '12px', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                                        {res.studentClass}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: 0 }}>{res.studentName}</h4>
                                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                                            Roll: {res.rollNo} • {WORD_BANKS[res.lang]?.label} • {new Date(res.date).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: '800', fontSize: '1.1rem', color: (res.score / res.total) >= 0.7 ? '#10b981' : '#f59e0b' }}>
                                            {res.score}/{res.total}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                            <p>No test history yet. Start an exam to see results here!</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // ── RESULTS PHASE ──────────────────────────────────────────
    if (phase === 'results') {
        const currentScore = questions.reduce((acc, q) => acc + (q.isCorrect ? 1 : 0), 0);
        const percentage = Math.round((currentScore / questions.length) * 100);

        return (
            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ padding: '3rem' }}>
                    <Trophy size={80} color="#f59e0b" style={{ marginBottom: '1.5rem' }} />
                    <h1 style={{ fontSize: '2.5rem' }}>{percentage}%</h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
                        Great job, {studentName}! You got {currentScore} out of {questions.length} correct.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                        <button
                            onClick={handleRestart}
                            style={{ padding: '14px', borderRadius: '12px', border: 'none', background: 'var(--primary)', color: 'white', fontWeight: '700', cursor: 'pointer' }}
                        >
                            {getUI(selectedLang, 'restart')}
                        </button>
                        <button
                            onClick={() => window.print()}
                            style={{ padding: '14px', borderRadius: '12px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontWeight: '700', cursor: 'pointer' }}
                        >
                            {getUI(selectedLang, 'print')}
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    // ── EXAM PHASE ───────────────────────────────────────────────
    if (phase === 'exam' && currentQuestion) {
        const progress = ((currentQ + 1) / questions.length) * 100;
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                            {studentName} • Roll No. {rollNo} • Class {studentClass}
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                            <Languages size={16} /> {WORD_BANKS[selectedLang]?.label || 'English'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '0.9rem', fontWeight: '600' }}>
                            <Timer size={16} /> {formatTime(timeLeft)}
                        </span>
                        <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 14px', borderRadius: '30px', fontWeight: '700', fontSize: '0.85rem' }}>
                            {currentQ + 1} / {questions.length}
                        </span>
                    </div>
                </div>

                <div style={{ height: '6px', background: '#f1f5f9', borderRadius: '3px', marginBottom: '2rem', overflow: 'hidden' }}>
                    <motion.div
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.3 }}
                        style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: '3px' }}
                    />
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentQ}
                        initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
                        className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}
                    >
                        <div style={{ display: 'inline-block', padding: '8px 20px', background: '#fef3c7', borderRadius: '30px', marginBottom: '1.5rem', fontSize: '0.9rem', fontWeight: '600', color: '#92400e' }}>
                            💡 {getUI(selectedLang, 'hint')}: {currentQuestion.hint}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                            {currentQuestion.display.map((ch, i) => {
                                const blankIdx = currentQuestion.blanks.findIndex(b => b.index === i);
                                const isBlank = blankIdx !== -1;
                                const blank = isBlank ? currentQuestion.blanks[blankIdx] : null;

                                if (isBlank) {
                                    const isAnswered = currentQuestion.answered;
                                    const isRight = isAnswered && blank.answer === blank.correct;
                                    const isWrong = isAnswered && blank.answer !== blank.correct;

                                    return (
                                        <motion.input
                                            key={i}
                                            type="text"
                                            readOnly
                                            value={blank.answer}
                                            onClick={() => setActiveBlank(blankIdx)}
                                            animate={{ scale: activeBlank === blankIdx ? 1.1 : 1 }}
                                            style={{
                                                width: '52px', height: '60px', textAlign: 'center',
                                                fontSize: '1.5rem', fontWeight: '800', textTransform: 'uppercase',
                                                borderRadius: '12px', border: isAnswered ? 'none' : `2.5px solid ${activeBlank === blankIdx ? 'var(--primary)' : '#e2e8f0'}`,
                                                background: isRight ? '#dcfce7' : isWrong ? '#fee2e2' : 'white',
                                                color: isRight ? '#166534' : isWrong ? '#991b1b' : '#334155',
                                                cursor: isAnswered ? 'default' : 'pointer',
                                                outline: 'none', transition: 'all 0.2s',
                                                boxShadow: activeBlank === blankIdx ? '0 0 0 4px rgba(99,102,241,0.1)' : 'none'
                                            }}
                                        />
                                    );
                                }
                                return (
                                    <div key={i} style={{ width: '52px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: '800', color: '#cbd5e1' }}>
                                        {ch}
                                    </div>
                                );
                            })}
                        </div>

                        {currentQuestion.answered ? (
                            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', color: currentQuestion.isCorrect ? '#10b981' : '#ef4444', marginBottom: '1.5rem' }}>
                                    {currentQuestion.isCorrect ? <CheckCircle size={28} /> : <XCircle size={28} />}
                                    <span style={{ fontSize: '1.4rem', fontWeight: '700' }}>
                                        {currentQuestion.isCorrect ? getUI(selectedLang, 'correct') : getUI(selectedLang, 'incorrect')}
                                    </span>
                                </div>
                                {!currentQuestion.isCorrect && (
                                    <div style={{ marginBottom: '1.5rem', color: '#64748b' }}>
                                        {getUI(selectedLang, 'correctSpelling')}: <b style={{ color: 'var(--primary)', fontSize: '1.3rem', letterSpacing: '1px' }}>{currentQuestion.word}</b>
                                    </div>
                                )}
                                <button
                                    onClick={() => {
                                        if (currentQ < questions.length - 1) {
                                            setCurrentQ(currentQ + 1);
                                            setActiveBlank(0);
                                        } else {
                                            setPhase('results');
                                        }
                                    }}
                                    className="btn-primary"
                                    style={{ padding: '12px 30px', borderRadius: '10px', fontSize: '1rem' }}
                                >
                                    {getUI(selectedLang, 'next')} <ArrowRight size={18} />
                                </button>
                            </motion.div>
                        ) : (
                            <div style={{ marginTop: '2rem' }}>
                                <button className="btn-primary" onClick={handleSubmitWord} style={{ padding: '14px 40px', borderRadius: '30px', fontSize: '1.1rem' }}>
                                    {getUI(selectedLang, 'submit')}
                                </button>
                            </div>
                        )}

                        <VirtualKeyboard
                            lang={selectedLang}
                            onKey={handleKeyClick}
                        />

                    </motion.div>
                </AnimatePresence>
            </div>
        );
    }

    return null;
};

export default LiveTest;
