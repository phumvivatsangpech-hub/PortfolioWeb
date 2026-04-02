/* ============================================================
   I18N.JS — Bilingual Language System (TH / EN)
   Usage: add data-i18n="key" to any element
          add data-i18n-placeholder="key" for inputs
   ============================================================ */

const translations = {
  en: {
    /* ── NAV ── */
    "nav.home":    "Home",
    "nav.about":   "About",
    "nav.works":   "Works",
    "nav.works.it":    "IT & Data Science",
    "nav.works.music": "Music & Sound",
    "nav.resume":  "Resume",
    "nav.contact": "Contact",

    /* ── HERO ── */
    "hero.greeting":  "Hello, I'm",
    "hero.name":      "YOUR NAME",
    "hero.role1":     "Full Stack Developer",
    "hero.role2":     "Sound Engineer",
    "hero.desc":      "3rd-Year IT & Data Science Student at Burapha University, Chanthaburi Campus. Crafting digital experiences where technology meets art.",
    "hero.btn.works": "See My Works",
    "hero.btn.contact": "Get In Touch",
    "hero.scroll":    "Scroll to explore",

    /* ── ABOUT SNAPSHOT ── */
    "about.label":   "About Me",
    "about.title":   "Where Technology\nMeets Artistry",
    "about.desc":    "I am a passionate student who bridges the world of code and sound. Authorized by my professor to pursue Sound Engineering alongside my IT studies — a testament to recognizing unique cross-disciplinary talent.",
    "about.btn":     "Read Full Story",

    /* ── FEATURED WORKS ── */
    "works.label":  "Featured Works",
    "works.title":  "Selected Projects",
    "works.btn":    "View All Works",
    "works.it.label": "IT & Data Science",
    "works.music.label": "Music & Sound",
    "works.p1.title": "Project Title One",
    "works.p1.desc": "A brief description of this project. Replace with your actual project details.",
    "works.p2.title": "Project Title Two",
    "works.p2.desc": "A brief description of this project. Replace with your actual project details.",
    "works.p3.title": "Sound Project One",
    "works.p3.desc": "A brief description of your sound engineering work or music production.",

    /* ── SKILLS ── */
    "skills.label": "Skills",
    "skills.title": "What I Bring",

    /* ── CONTACT ── */
    "contact.label":   "Contact",
    "contact.title":   "Let's Work Together",
    "contact.desc":    "Whether you're looking for a Full Stack Developer or Sound Engineer for your next project — I'd love to connect.",
    "contact.name":    "Your Name",
    "contact.email":   "Your Email",
    "contact.message": "Your Message",
    "contact.send":    "Send Message",

    /* ── RESUME ── */
    "resume.label":    "Resume",
    "resume.title":    "Curriculum Vitae",
    "resume.download": "Download PDF",
    "resume.edu":      "Education",
    "resume.exp":      "Experience",

    /* ── FOOTER ── */
    "footer.tagline": "\"Built with code, shaped by sound, inspired by the ancient.\"",
    "footer.rights":  "All rights reserved.",
  },

  th: {
    /* ── NAV ── */
    "nav.home":    "หน้าแรก",
    "nav.about":   "เกี่ยวกับ",
    "nav.works":   "ผลงาน",
    "nav.works.it":    "IT & Data Science",
    "nav.works.music": "ดนตรี & เสียง",
    "nav.resume":  "เรซูเม่",
    "nav.contact": "ติดต่อ",

    /* ── HERO ── */
    "hero.greeting":  "สวัสดีครับ ผม",
    "hero.name":      "ชื่อของคุณ",
    "hero.role1":     "Full Stack Developer",
    "hero.role2":     "วิศวกรเสียง",
    "hero.desc":      "นักศึกษาชั้นปีที่ 3 สาขาเทคโนโลยีสารสนเทศและวิทยาการข้อมูล ม.บูรพา วิทยาเขตจันทบุรี สร้างประสบการณ์ดิจิทัลในจุดที่เทคโนโลยีพบกับศิลปะ",
    "hero.btn.works": "ดูผลงาน",
    "hero.btn.contact": "ติดต่อผม",
    "hero.scroll":    "เลื่อนเพื่อสำรวจ",

    /* ── ABOUT SNAPSHOT ── */
    "about.label":   "เกี่ยวกับผม",
    "about.title":   "จุดที่เทคโนโลยี\nพบกับศิลปะ",
    "about.desc":    "ผมเป็นนักศึกษาที่เชื่อมโลกของโค้ดและเสียงเข้าด้วยกัน อาจารย์อนุมัติให้ผมฝึกงานด้าน Sound Engineering ควบคู่กับการเรียน IT — นี่คือหลักฐานของทักษะข้ามสาขาที่ได้รับการยอมรับ",
    "about.btn":     "อ่านประวัติเพิ่มเติม",

    /* ── FEATURED WORKS ── */
    "works.label":  "ผลงานเด่น",
    "works.title":  "ผลงานที่คัดสรร",
    "works.btn":    "ดูผลงานทั้งหมด",
    "works.it.label": "IT & Data Science",
    "works.music.label": "ดนตรี & เสียง",
    "works.p1.title": "ชื่อโปรเจกต์ที่ 1",
    "works.p1.desc": "อธิบายโปรเจกต์สั้นๆ แก้ไขตรงนี้เพื่อใส่รายละเอียดจริงๆ",
    "works.p2.title": "ชื่อโปรเจกต์ที่ 2",
    "works.p2.desc": "อธิบายโปรเจกต์สั้นๆ แก้ไขตรงนี้เพื่อใส่รายละเอียดจริงๆ",
    "works.p3.title": "โปรเจกต์เสียงที่ 1",
    "works.p3.desc": "อธิบายผลงานด้าน Sound Engineering หรือการผลิตดนตรี",

    /* ── SKILLS ── */
    "skills.label": "ทักษะ",
    "skills.title": "สิ่งที่ผมทำได้",

    /* ── CONTACT ── */
    "contact.label":   "ติดต่อ",
    "contact.title":   "มาทำงานร่วมกัน",
    "contact.desc":    "ไม่ว่าคุณจะต้องการ Full Stack Developer หรือ Sound Engineer สำหรับโปรเจกต์ถัดไป — ผมยินดีคุยด้วยเสมอ",
    "contact.name":    "ชื่อของคุณ",
    "contact.email":   "อีเมลของคุณ",
    "contact.message": "ข้อความของคุณ",
    "contact.send":    "ส่งข้อความ",

    /* ── RESUME ── */
    "resume.label":    "เรซูเม่",
    "resume.title":    "ประวัติย่อ",
    "resume.download": "ดาวน์โหลด PDF",
    "resume.edu":      "การศึกษา",
    "resume.exp":      "ประสบการณ์",

    /* ── FOOTER ── */
    "footer.tagline": "\"สร้างด้วยโค้ด หล่อหลอมด้วยเสียง บันดาลใจจากความโบราณ\"",
    "footer.rights":  "สงวนลิขสิทธิ์",
  }
};

let currentLang = localStorage.getItem('portfolio-lang') || 'en';

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('portfolio-lang', lang);

  // Update all data-i18n elements
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const text = translations[lang][key];
    if (text) {
      // Handle newlines (for multiline headings)
      if (text.includes('\n')) {
        el.innerHTML = text.split('\n').join('<br>');
      } else {
        el.textContent = text;
      }
    }
  });

  // Update placeholder attributes
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const text = translations[lang][key];
    if (text) el.placeholder = text;
  });

  // Update lang toggle buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  // Update html lang attribute
  document.documentElement.lang = lang;
}

function initLanguage() {
  // Bind toggle buttons
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-lang'));
    });
  });

  // Apply saved or default language
  applyLanguage(currentLang);
}

// Export for use in other scripts
if (typeof module !== 'undefined') module.exports = { initLanguage, applyLanguage, translations };
