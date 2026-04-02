/* ============================================================
   VISITOR-COUNTER.JS
   ใช้ CountAPI.xyz — free, no sign-up, cloud-based counter
   ================================================================
   📌 วิธีใช้:
   1. ใส่ <div id="visitorCounter"></div> ในหน้าที่ต้องการ
   2. โหลด script นี้: <script src="js/visitor-counter.js"></script>
   3. เรียก initVisitorCounter() หลัง DOMContentLoaded

   📌 วิธีเปลี่ยน namespace (สำคัญ! ทำก่อน deploy):
   - เปลี่ยน NAMESPACE ด้านล่างให้ unique สำหรับเว็บคุณ
   - ตัวอย่าง: "portfolio-yourname-2025"
   ============================================================ */

(function () {

  // ── CONFIG (แก้ตรงนี้) ──────────────────────────────────
  const NAMESPACE = 'portfolio-buu-it-sound';  // เปลี่ยนให้ unique
  const KEY       = 'total-visits';            // ไม่ต้องแก้
  // ─────────────────────────────────────────────────────────

  const API_HIT = `https://api.countapi.xyz/hit/${NAMESPACE}/${KEY}`;
  const API_GET = `https://api.countapi.xyz/get/${NAMESPACE}/${KEY}`;

  /* จัดรูปแบบตัวเลข 1234567 → "1,234,567" */
  function formatNumber(n) {
    return Number(n).toLocaleString();
  }

  /* Animate counting up */
  function animateCount(el, from, to, duration) {
    const start = performance.now();
    const range = to - from;
    function step(ts) {
      const progress = Math.min((ts - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(from + range * eased));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* สร้าง HTML widget */
  function buildWidget(container, count) {
    container.innerHTML = `
      <div class="vc-widget">
        <div class="vc-icon">👁</div>
        <div class="vc-info">
          <div class="vc-number" id="vcNumber">—</div>
          <div class="vc-label" id="vcLabel">Total Visitors</div>
        </div>
      </div>
    `;

    /* เริ่ม animate หลัง element ปรากฏ */
    requestAnimationFrame(() => {
      const numEl = container.querySelector('#vcNumber');
      if (numEl && count != null) {
        animateCount(numEl, 0, count, 1800);
      }
    });
  }

  /* Main init */
  function initVisitorCounter() {
    const container = document.getElementById('visitorCounter');
    if (!container) return;

    /* แสดง loading state */
    container.innerHTML = `
      <div class="vc-widget vc-loading">
        <div class="vc-icon">👁</div>
        <div class="vc-info">
          <div class="vc-number">…</div>
          <div class="vc-label" id="vcLabel">Visitors</div>
        </div>
      </div>
    `;

    /* เรียก CountAPI — hit = นับ +1 และ return ค่าปัจจุบัน */
    fetch(API_HIT)
      .then(r => r.json())
      .then(data => {
        buildWidget(container, data.value);
      })
      .catch(() => {
        /* fallback: ลองดึงค่าโดยไม่นับ (กรณี CountAPI down) */
        fetch(API_GET)
          .then(r => r.json())
          .then(data => buildWidget(container, data.value))
          .catch(() => {
            /* ถ้า offline ทั้งหมด ใช้ localStorage fallback */
            let local = parseInt(localStorage.getItem('vc_local') || '0') + 1;
            localStorage.setItem('vc_local', local);
            buildWidget(container, local);
          });
      });
  }

  /* Export */
  window.initVisitorCounter = initVisitorCounter;

})();
