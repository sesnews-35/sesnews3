
# শেষ নিউজ — প্রো সেটআপ (GitHub Pages + Google Sheets + Apps Script + PWA)

## কী আছে
- **ফুল রেসপন্সিভ UI/UX**, ক্যাটাগরি ন্যাভ, সার্চ, পেজিনেশন
- **ডিটেইল পেজ**: শেয়ার বাটন + Schema.org JSON-LD
- **ইমেজ ফিক্সড রেশিও** (16:9), ফলব্যাক ইমেজ
- **সুপারফাস্ট লোড**: Service Worker cache + SWR + ETag পোলিং
- **PWA**: `manifest.webmanifest`, `sw.js`
- **ডেটা**: `data/news.json` (Apps Script দিয়ে আপডেটযোগ্য)

## আপলোড স্টেপ
1) এই ZIP GitHub রিপোতে আপলোড করুন (root এ ফাইল রাখুন)।  
2) Settings → Pages → Deploy from branch (main/root).  
3) লিংক ওপেন করুন, হেডার/ফুটার/ক্যাটাগরি অটো দেখাবে।

## Google Sheets → GitHub (ঐচ্ছিক)
- `scripts/google-apps-script.gs` Apps Script প্রজেক্টে কপি করুন।
- Script Properties-এ দিন: `GITHUB_TOKEN, GH_OWNER, GH_REPO, GH_BRANCH=main, GH_PATH=data/news.json`  
- ট্রিগার হিসেবে **Time-driven** বা **On form submit** ব্যবহার করুন।

## কনফিগ
- `assets/js/config.js` → ক্যাটাগরি, হোমপেজ কাউন্ট, পোলিং টাইম ইত্যাদি।
- `assets/img/placeholder.jpg` ইমেজ না থাকলে এটি দেখবে।

— জেনারেটেড: 2025-08-24T16:29:06
