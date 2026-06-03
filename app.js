/* ===== PREVENT COPY & DRAG GLOBALLY ===== */
const preventCopyDrag = (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (document.body.classList.contains('text-hovered') && !document.body.classList.contains('blackhole-active')) {
    if (e.type === 'dragstart') e.preventDefault(); // Still block image drags
    return; // Allow selecting and copying text
  }
  e.preventDefault();
};
document.addEventListener('contextmenu', preventCopyDrag);
document.addEventListener('selectstart', preventCopyDrag);
document.addEventListener('dragstart', preventCopyDrag);
document.addEventListener('copy', preventCopyDrag);
document.addEventListener('cut', preventCopyDrag);

/* ===== BINARY RAIN SYSTEM ===== */
(function () {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, columns = [];
  const fontSize = 13;
  const colSpacing = 18;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    initColumns();
  }

  function initColumns() {
    const colCount = Math.ceil(W / colSpacing);
    columns = [];
    for (let i = 0; i < colCount; i++) {
      columns.push({
        x: i * colSpacing,
        y: Math.random() * -H,
        speed: 2 + Math.random() * 3,
        chars: []
      });
    }
  }

  window.addEventListener('resize', resize);
  resize();

  let last = 0;
  const fpsInterval = 1000 / 60;

  function drawRain(ts) {
    requestAnimationFrame(drawRain);
    const elapsed = ts - last;
    if (elapsed < fpsInterval) return;
    last = ts - (elapsed % fpsInterval);

    ctx.clearRect(0, 0, W, H);
    ctx.font = `${fontSize}px 'Space Mono', monospace`;

    columns.forEach(col => {
      col.y += col.speed;
      if (col.y > H + 200) {
        col.y = Math.random() * -200;
        col.speed = 2 + Math.random() * 3;
      }

      const charCount = Math.floor(col.y / fontSize);
      for (let j = 0; j < charCount; j++) {
        const charY = j * fontSize;
        if (charY < 0 || charY > H) continue;

        if (!col.chars[j] || Math.random() < 0.02) {
          col.chars[j] = Math.random() > 0.5 ? '1' : '0';
        }

        const char = col.chars[j];
        const isHead = (j === charCount - 1);

        if (isHead) {
          ctx.fillStyle = `rgba(0,255,200,0.25)`;
        } else {
          const alpha = 0.04 + ((j / charCount) * 0.08);
          ctx.fillStyle = `rgba(0,255,200,${alpha})`;
        }
        ctx.fillText(char, col.x, charY);
      }
    });
  }
  requestAnimationFrame(drawRain);
})();

/* ===== CUSTOM SMOOTH SCROLL WITH MOMENTUM ===== */
let isScrolling = false;
let targetScrollY = window.scrollY;
let rafId = null;

// Only apply on desktop wheel events. Touch devices use native momentum scrolling.
window.addEventListener('wheel', (e) => {
  // If the wheel event is inside an open, scrollable modal — let the modal handle it
  const modal = e.target.closest('.modal');
  if (modal) {
    const canScrollDown = modal.scrollTop < modal.scrollHeight - modal.clientHeight - 1;
    const canScrollUp = modal.scrollTop > 0;
    if ((e.deltaY > 0 && canScrollDown) || (e.deltaY < 0 && canScrollUp)) {
      return; // don't intercept — allow native modal scroll
    }
  }

  e.preventDefault();
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY + e.deltaY * 0.55));
  if (!isScrolling) startMomentumScroll();
}, { passive: false });

/* ===== COPY PHONE FUNCTIONALITY ===== */
const phoneCopyBtn = document.getElementById('phoneCopyBtn');
const phoneNumberText = document.getElementById('phoneNumberText');
const copyToast = document.getElementById('copyToast');
if (phoneCopyBtn) {
  phoneCopyBtn.addEventListener('click', () => {
    if (phoneNumberText && copyToast) {
      navigator.clipboard.writeText(phoneNumberText.innerText.trim());
      copyToast.classList.add('show');
      setTimeout(() => {
        copyToast.classList.remove('show');
      }, 3000);
    }
  });
}

function startMomentumScroll() {
  isScrolling = true;
  let lastPos = window.scrollY;

  function tick() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetScrollY = Math.max(0, Math.min(maxScroll, targetScrollY));

    const currentPos = window.scrollY;
    const diff = targetScrollY - currentPos;
    const step = diff * 0.08; // smooth deceleration coefficient

    // If extremely close, finish scroll and exit
    if (Math.abs(diff) < 0.25) {
      window.scrollTo(0, targetScrollY);
      isScrolling = false;
      return;
    }

    window.scrollTo(0, currentPos + step);

    // If scroll position didn't change (hit top or bottom boundary), stop to prevent lock-up
    const newPos = window.scrollY;
    if (Math.abs(newPos - lastPos) < 0.1) {
      targetScrollY = newPos;
      isScrolling = false;
      return;
    }
    lastPos = newPos;

    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);
}

// Track normal scrolls to sync targetScrollY (e.g. from keyboard, scrollbar, etc.)
window.addEventListener('scroll', () => {
  if (!isScrolling) {
    targetScrollY = window.scrollY;
  }
}, { passive: true });

/* ===== NAVIGATION ===== */
(function () {
  const links = document.querySelectorAll('.nav-links a');
  const indicator = document.querySelector('.nav-indicator');
  const hamburger = document.querySelector('.hamburger');
  const drawer = document.querySelector('.mobile-drawer');
  const overlay = document.querySelector('.drawer-overlay');
  const drawerLinks = document.querySelectorAll('.mobile-drawer a');
  const sections = document.querySelectorAll('section[id]');

  function moveIndicator(el) {
    if (!el || !indicator) return;
    indicator.style.left = el.offsetLeft + 'px';
    indicator.style.width = el.offsetWidth + 'px';
  }

  // Active section on scroll
  function updateActive() {
    let current = 'home';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 100) current = s.id;
    });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
      if (a.classList.contains('active')) moveIndicator(a);
    });
    drawerLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  window.addEventListener('load', updateActive);
  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-links a.active');
    if (active) moveIndicator(active);
  });

  // Hamburger toggle
  function toggleDrawer() {
    hamburger.classList.toggle('open');
    drawer.classList.toggle('open');
    overlay.classList.toggle('open');
    document.body.style.overflow = drawer.classList.contains('open') ? 'hidden' : '';
  }
  hamburger.addEventListener('click', toggleDrawer);
  overlay.addEventListener('click', toggleDrawer);
  drawerLinks.forEach(a => a.addEventListener('click', () => {
    if (drawer.classList.contains('open')) toggleDrawer();
  }));

  // Smooth scroll with offset & sync with targetScrollY
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        const y = target.offsetTop - 64;
        targetScrollY = y;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });
})();

/* ===== BINARY CLOCK ===== */
(function () {
  const hBits = document.querySelectorAll('#clock-h .clock-bit');
  const mBits = document.querySelectorAll('#clock-m .clock-bit');
  const sBits = document.querySelectorAll('#clock-s .clock-bit');

  function updateClock() {
    const now = new Date();
    setBits(hBits, now.getHours(), 6);
    setBits(mBits, now.getMinutes(), 6);
    setBits(sBits, now.getSeconds(), 6);
  }
  function setBits(els, val, len) {
    const bin = val.toString(2).padStart(len, '0');
    els.forEach((el, i) => {
      el.textContent = bin[i];
      el.classList.toggle('on', bin[i] === '1');
      el.classList.toggle('off', bin[i] === '0');
    });
  }
  updateClock();
  setInterval(updateClock, 1000);
})();

/* ===== COLLAPSIBLE PANELS ===== */
document.querySelectorAll('[data-toggle]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.toggle);
    if (!target) return;
    const isOpen = target.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    if (btn.dataset.textOpen) {
      btn.childNodes[0].textContent = isOpen ? btn.dataset.textClose : btn.dataset.textOpen;
    }
  });
});

/* ===== CONVERTER ===== */
(function () {
  const decIn = document.getElementById('decInput');
  const binIn = document.getElementById('binInput');
  const hexIn = document.getElementById('hexInput');
  const steps = document.getElementById('convSteps');
  const copyBtn = document.getElementById('copyBtn');
  let lastEdited = 'dec';

  function clearError() {
    decIn.classList.remove('error');
    binIn.classList.remove('error');
    hexIn.classList.remove('error');
  }

  decIn.addEventListener('input', () => {
    clearError(); lastEdited = 'dec';
    const v = decIn.value.trim();
    if (v === '') { binIn.value = ''; hexIn.value = ''; steps.textContent = 'Type a number above to see conversion steps'; return }
    const n = parseInt(v, 10);
    if (isNaN(n) || n < 0 || v !== n.toString()) {
      decIn.classList.add('error'); binIn.value = ''; hexIn.value = ''; steps.textContent = 'Invalid decimal'; return;
    }
    binIn.value = n.toString(2);
    hexIn.value = n.toString(16).toUpperCase();
    steps.innerHTML = genSteps(n);
  });

  binIn.addEventListener('input', () => {
    clearError(); lastEdited = 'bin';
    const v = binIn.value.trim();
    if (v === '') { decIn.value = ''; hexIn.value = ''; steps.textContent = 'Type a number above to see conversion steps'; return }
    if (!/^[01]+$/.test(v)) {
      binIn.classList.add('error'); decIn.value = ''; hexIn.value = ''; steps.textContent = 'Invalid binary'; return;
    }
    const n = parseInt(v, 2);
    decIn.value = n; hexIn.value = n.toString(16).toUpperCase();
    steps.innerHTML = genBinToDec(v);
  });

  hexIn.addEventListener('input', () => {
    clearError(); lastEdited = 'hex';
    const v = hexIn.value.trim();
    if (v === '') { decIn.value = ''; binIn.value = ''; steps.textContent = 'Type a number above to see conversion steps'; return }
    if (!/^[0-9A-Fa-f]+$/.test(v)) {
      hexIn.classList.add('error'); decIn.value = ''; binIn.value = ''; steps.textContent = 'Invalid hexadecimal'; return;
    }
    const n = parseInt(v, 16);
    decIn.value = n; binIn.value = n.toString(2);
    steps.innerHTML = `<div class="step-line">Hex ${v.toUpperCase()} → Decimal ${n}</div><div class="step-line">Decimal ${n} → Binary ${n.toString(2)}</div>`;
  });

  function genSteps(n) {
    if (n === 0) return '<div class="step-line">0 ÷ 2 = 0 <span style="color:var(--accent)">R 0</span></div><div class="step-line" style="margin-top: 8px;">Result: <strong style="color:var(--accent)">0</strong></div>';
    let rem = [], q = n, lines = [];
    let delay = 0;
    while (q > 0) {
      const r = q % 2; rem.push(r);
      lines.push(`<div class="step-line" style="animation-delay: ${delay}ms">${q} ÷ 2 = ${Math.floor(q / 2)} <span style="color:var(--accent)">R ${r}</span></div>`);
      q = Math.floor(q / 2);
      delay += 40;
    }
    lines.push(`<div class="step-line" style="animation-delay: ${delay}ms; margin-top: 8px;">Read remainders bottom→top: <strong style="color:var(--accent)">${rem.reverse().join('')}</strong></div>`);
    return lines.join('');
  }

  function genBinToDec(b) {
    const bits = [...b];
    let lines = [], sum = 0;
    let delay = 0;
    bits.forEach((bit, i) => {
      const power = bits.length - 1 - i;
      const val = parseInt(bit) * Math.pow(2, power);
      if (bit === '1') {
        lines.push(`<div class="step-line" style="animation-delay: ${delay}ms">1 × 2<sup>${power}</sup> = ${val}</div>`);
        sum += val;
        delay += 40;
      }
    });
    lines.push(`<div class="step-line" style="animation-delay: ${delay}ms; margin-top: 8px;">Sum = <strong style="color:var(--accent)">${sum}</strong></div>`);
    return lines.join('');
  }

  // Copy
  copyBtn.addEventListener('click', () => {
    let text = '';
    if (lastEdited === 'dec') text = binIn.value;
    else if (lastEdited === 'bin') text = decIn.value;
    else text = decIn.value;
    if (text) navigator.clipboard.writeText(text).then(() => {
      copyBtn.textContent = '✓ Copied'; copyBtn.classList.add('copied');
      setTimeout(() => { copyBtn.textContent = 'Copy Result'; copyBtn.classList.remove('copied') }, 1500);
    });
  });
})();

/* ===== INTERACTIVE EXAMPLES GENERATOR ===== */
function renderIntExample(n) {
  const stepsContainer = document.getElementById('int-example-steps');
  const resultContainer = document.getElementById('int-example-result');

  if (isNaN(n) || n < 1 || n > 255) {
    stepsContainer.innerHTML = '<div style="color:#ff4444;text-align:center;padding:20px;font-family:var(--font-mono);">Please enter a number between 1 and 255.</div>';
    resultContainer.innerHTML = '';
    return;
  }

  let temp = n;
  let divisions = [];
  let remainders = [];

  while (temp > 0) {
    const q = Math.floor(temp / 2);
    const r = temp % 2;
    divisions.push({ val: temp, quotient: q, remainder: r });
    remainders.push(r);
    temp = q;
  }

  let html = '';
  divisions.forEach(step => {
    const remClass = step.remainder === 1 ? 'rem-1' : 'rem-0';
    html += `
      <div class="example-step-row">
        <span class="step-eq">${step.val} ÷ 2</span>
        <span class="step-arrow">→</span>
        <span class="step-q">Quotient: ${step.quotient}</span>
        <span class="step-r">
          <span class="remainder-badge ${remClass}">Remainder: ${step.remainder}</span>
        </span>
      </div>
    `;
  });
  stepsContainer.innerHTML = html;

  const revRemainders = [...remainders].reverse();
  let digitHtml = '';
  revRemainders.forEach((digit, i) => {
    digitHtml += `<span class="anim-digit" style="animation-delay: ${i * 80}ms">${digit}</span> `;
  });

  resultContainer.innerHTML = `
    <div class="example-final" style="margin-top:20px;">
      Read remainders bottom to top: <span style="font-family:var(--font-mono);font-weight:700;letter-spacing:2px;">${digitHtml}</span> = <strong>${n}</strong> in binary
    </div>
  `;
}

function renderFractionExample(isNonTerminating) {
  const stepsContainer = document.getElementById('frac-example-steps');
  const resultContainer = document.getElementById('frac-example-result');
  const toggleBtn = document.getElementById('frac-toggle-btn');

  if (isNonTerminating) {
    toggleBtn.textContent = 'Switch to Terminating Example (0.625)';
    let val = 0.1;
    let html = '';
    for (let i = 1; i <= 8; i++) {
      const next = val * 2;
      const integerPart = Math.floor(next);
      const fracPart = Number((next - integerPart).toFixed(5));
      const remClass = integerPart === 1 ? 'rem-1' : 'rem-0';
      html += `
        <div class="example-step-row">
          <span class="step-eq">${val.toFixed(1)} × 2 = ${next.toFixed(1)}</span>
          <span class="step-arrow">→</span>
          <span class="step-q">Integer Part: ${integerPart}</span>
          <span class="step-r">
            <span class="remainder-badge ${remClass}">Take: ${integerPart}</span>
          </span>
        </div>
      `;
      val = fracPart;
    }
    html += `
      <div class="example-step-row" style="justify-content:center;color:var(--muted);opacity:0.6;">
        <span>... pattern repeats ...</span>
      </div>
    `;
    stepsContainer.innerHTML = html;
    resultContainer.innerHTML = `
      <div class="example-final" style="margin-top:20px;">
        0.1₁₀ ≈ <strong>0.00011001...</strong>₂ (non-terminating pattern 0011 repeats)
      </div>
    `;
  } else {
    toggleBtn.textContent = 'Switch to Non-terminating Example (0.1)';
    let val = 0.625;
    let html = '';
    const steps = [
      { v: 0.625, next: 1.25, int: 1, cont: 0.25 },
      { v: 0.25, next: 0.5, int: 0, cont: 0.5 },
      { v: 0.5, next: 1.0, int: 1, cont: 0 }
    ];
    steps.forEach(step => {
      const remClass = step.int === 1 ? 'rem-1' : 'rem-0';
      html += `
        <div class="example-step-row">
          <span class="step-eq">${step.v} × 2 = ${step.next}</span>
          <span class="step-arrow">→</span>
          <span class="step-q">Integer Part: ${step.int}</span>
          <span class="step-r">
            <span class="remainder-badge ${remClass}">Take: ${step.int}</span>
          </span>
        </div>
      `;
    });
    stepsContainer.innerHTML = html;
    resultContainer.innerHTML = `
      <div class="example-final" style="margin-top:20px;">
        Read integer parts top to bottom: <strong>.1 0 1</strong> = <strong>0.625</strong> in binary
      </div>
    `;
  }
}

function renderBinToDecExample(binStr) {
  const tableContainer = document.getElementById('bin-to-dec-table-container');
  const equationContainer = document.getElementById('bin-to-dec-equation');
  const resultContainer = document.getElementById('bin-to-dec-result');

  if (!/^[01]+$/.test(binStr) || binStr.length === 0 || binStr.length > 8) {
    tableContainer.innerHTML = '<div style="color:#ff4444;text-align:center;padding:20px;font-family:var(--font-mono);">Please enter a valid binary number (up to 8 bits).</div>';
    equationContainer.innerHTML = '';
    resultContainer.innerHTML = '';
    return;
  }

  const bits = [...binStr];
  const len = bits.length;

  let headerHtml = '';
  let powerHtml = '';
  let valueHtml = '';
  let activeHtml = '';

  let terms = [];
  let sum = 0;

  bits.forEach((bit, idx) => {
    const power = len - 1 - idx;
    const value = Math.pow(2, power);
    const isActive = bit === '1';

    headerHtml += `<th class="grid-bit">${bit}</th>`;
    powerHtml += `<td class="grid-label">2<sup>${power}</sup></td>`;
    valueHtml += `<td class="grid-value">${value}</td>`;

    if (isActive) {
      activeHtml += `<td class="grid-status active">✓</td>`;
      sum += value;
      terms.push({ val: value, active: true });
    } else {
      activeHtml += `<td class="grid-status inactive">✗</td>`;
      terms.push({ val: value, active: false });
    }
  });

  tableContainer.innerHTML = `
    <table class="positional-grid-table">
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>
        <tr>${powerHtml}</tr>
        <tr>${valueHtml}</tr>
        <tr>${activeHtml}</tr>
      </tbody>
    </table>
  `;

  let eqHtml = '';
  terms.forEach((term, i) => {
    if (term.active) {
      eqHtml += `<span class="sum-term" style="animation-delay: ${i * 100}ms">${term.val}</span>`;
    } else {
      eqHtml += `<span class="sum-term excluded" style="animation-delay: ${i * 100}ms"><s>${term.val}</s></span>`;
    }
    if (i < terms.length - 1) {
      eqHtml += ' + ';
    }
  });
  eqHtml += ` = <span class="sum-term" style="animation-delay: ${terms.length * 100}ms; font-weight:700; color:var(--accent);">${sum}</span>`;

  equationContainer.innerHTML = `<div class="sum-equation">${eqHtml}</div>`;

  resultContainer.innerHTML = `
    <div class="example-final" style="margin-top:20px;">
      <strong>${binStr}</strong> in binary = <strong>${sum}</strong> in decimal
    </div>
  `;
}

/* ===== MODAL TECHNICAL ANIMATIONS ===== */
let activeModal = null;
const globalOverlay = document.getElementById('globalModalOverlay');

function openModal(modal, triggerElement) {
  const triggerRect = triggerElement.getBoundingClientRect();
  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const triggerCenterY = triggerRect.top + triggerRect.height / 2;

  const viewportCenterX = window.innerWidth / 2;
  const viewportCenterY = window.innerHeight / 2;

  const offsetX = triggerCenterX - viewportCenterX;
  const offsetY = triggerCenterY - viewportCenterY;

  modal.style.transformOrigin = 'center center';
  modal.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(0.3)`;
  modal.style.opacity = '0';
  modal.style.display = 'flex';

  modal.offsetHeight; // trigger reflow

  modal.style.transition = 'transform 380ms cubic-bezier(0.34, 1.45, 0.64, 1), opacity 250ms ease';
  modal.style.transform = 'translate(-50%, -50%) scale(1)';
  modal.style.opacity = '1';

  globalOverlay.style.transition = 'opacity 250ms ease';
  globalOverlay.style.opacity = '1';
  globalOverlay.style.pointerEvents = 'auto';

  modal.triggerElement = triggerElement;
  activeModal = modal;
}

function closeModal(modal, triggerElement) {
  const triggerRect = triggerElement.getBoundingClientRect();
  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const triggerCenterY = triggerRect.top + triggerRect.height / 2;

  const offsetX = triggerCenterX - window.innerWidth / 2;
  const offsetY = triggerCenterY - window.innerHeight / 2;

  modal.style.transition = 'transform 280ms cubic-bezier(0.32, 0, 0.67, 0), opacity 220ms ease';
  modal.style.transform = `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px)) scale(0.3)`;
  modal.style.opacity = '0';

  globalOverlay.style.transition = 'opacity 200ms ease';
  globalOverlay.style.opacity = '0';
  globalOverlay.style.pointerEvents = 'none';

  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
}

// Bind modal Openers
document.querySelectorAll('.show-more-btn, .example-toggle, #asciiOpenBtn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    if (btn.id === 'frac-toggle-btn') return;

    let targetId = btn.dataset.target || btn.getAttribute('data-target');
    if (!targetId && btn.id === 'asciiOpenBtn') targetId = 'asciiModal';

    const modal = document.getElementById(targetId);
    if (modal) {
      openModal(modal, btn);

      // Initialize dynamic examples on open
      if (targetId === 'exampleModal1') {
        const customIn = document.getElementById('int-custom-input');
        renderIntExample(parseInt(customIn.value) || 42);
      } else if (targetId === 'exampleModal2') {
        isFracNonTerminating = false;
        renderFractionExample(false);
      } else if (targetId === 'exampleModal3') {
        const customIn = document.getElementById('bin-custom-input');
        renderBinToDecExample(customIn.value || '1011');
      }
    }
  });
});

// Bind modal Closers
document.querySelectorAll('.modal-close-circle, .modal-close-text').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const modal = btn.closest('.modal');
    if (modal && modal.triggerElement) {
      closeModal(modal, modal.triggerElement);
      if (activeModal === modal) activeModal = null;
    }
  });
});

// Overlay backdrop click to close
globalOverlay.addEventListener('click', () => {
  if (activeModal && activeModal.triggerElement) {
    closeModal(activeModal, activeModal.triggerElement);
    activeModal = null;
  }
});

// ESC key press to close
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && activeModal && activeModal.triggerElement) {
    closeModal(activeModal, activeModal.triggerElement);
    activeModal = null;
  }
});

// Bind custom input triggers inside modals
const intCustomInput = document.getElementById('int-custom-input');
if (intCustomInput) {
  intCustomInput.addEventListener('input', () => {
    let val = parseInt(intCustomInput.value);
    if (isNaN(val)) val = 0;
    renderIntExample(val);
  });
}

const fracToggleBtn = document.getElementById('frac-toggle-btn');
let isFracNonTerminating = false;
if (fracToggleBtn) {
  fracToggleBtn.addEventListener('click', () => {
    isFracNonTerminating = !isFracNonTerminating;
    renderFractionExample(isFracNonTerminating);
  });
}

const binCustomInput = document.getElementById('bin-custom-input');
if (binCustomInput) {
  binCustomInput.addEventListener('input', () => {
    let val = binCustomInput.value.replace(/[^01]/g, '');
    binCustomInput.value = val;
    renderBinToDecExample(val);
  });
}

/* ===== ASCII TABLE SEARCH GENERATION ===== */
(function () {
  const search = document.getElementById('asciiSearch');
  const tbody = document.getElementById('asciiBody');

  let html = '';
  for (let i = 32; i <= 126; i++) {
    const ch = i === 32 ? 'SP' : String.fromCharCode(i);
    html += `<tr><td>${i}</td><td>${i.toString(16).toUpperCase()}</td><td>${i.toString(2).padStart(8, '0')}</td><td>${ch}</td></tr>`;
  }
  tbody.innerHTML = html;

  search.addEventListener('input', () => filterRows(search.value.trim().toLowerCase()));
  function filterRows(q) {
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(r => {
      const cells = [...r.querySelectorAll('td')].map(c => c.textContent.toLowerCase());
      const match = !q || cells.some(c => c.includes(q));
      r.style.display = match ? '' : 'none';
      r.classList.toggle('highlight', !!q && match);
    });
  }
})();

/* ===== CUSTOM CURSOR SYSTEM ===== */
(function () {
  const cursor = document.getElementById('customCursor');
  if (!cursor) return;

  let mx = -200, my = -200;
  let cx = -200, cy = -200;
  let isHover = false, isText = false, isPressed = false;
  let lastTrailTime = 0;

  function lerp(a, b, t) { return a + (b - a) * t; }

  // ---- Ultra snappy lerp follow (0.65 = extremely responsive, near-instantaneous) ----
  (function tick() {
    cx = lerp(cx, mx, 0.65);
    cy = lerp(cy, my, 0.65);
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    requestAnimationFrame(tick);
  })();

  // ---- Text-node elements that should show an I-beam ----
  const TEXT_TAGS = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TD', 'TH', 'SPAN', 'EM', 'STRONG', 'SMALL', 'BLOCKQUOTE', 'DT', 'DD']);

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;

    const el = e.target;

    // Clickable: any interactive ancestor
    const clickable = !!el.closest(
      'button, a, input, select, textarea, [role="button"], [tabindex="0"], label'
    );

    // Text: hybrid selector + computed cursor matching
    let textCursor = false;
    if (!clickable) {
      const cs = window.getComputedStyle(el);
      const isTextCursor = (cs.cursor === 'text' || cs.cursor === 'auto') && el.textContent.trim().length > 0;
      const isStructureTag = ['CANVAS', 'IMG', 'VIDEO', 'SVG', 'PATH', 'CIRCLE', 'RECT', 'LINE', 'POLYLINE', 'POLYGON', 'BODY', 'HTML', 'SECTION', 'ARTICLE', 'DIV', 'HEADER', 'FOOTER', 'NAV', 'ASIDE', 'MAIN'].includes(el.tagName.toUpperCase());

      textCursor = (isTextCursor && !isStructureTag) || !!el.closest([...TEXT_TAGS].map(t => t.toLowerCase()).join(','));
    }

    isHover = clickable;
    isText = textCursor;
    document.body.classList.toggle('text-hovered', !!isText);
    applyState();

    // ---- Binary trail ----
    const now = performance.now();
    if (now - lastTrailTime > 60) {
      lastTrailTime = now;
      spawnTrailBit(e.clientX, e.clientY);
    }
  });

  document.addEventListener('mousedown', () => { isPressed = true; applyState(); });
  document.addEventListener('mouseup', () => { isPressed = false; applyState(); });
  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });

  function applyState() {
    cursor.classList.toggle('cursor-hover', isHover && !isPressed);
    cursor.classList.toggle('cursor-text', isText && !isHover && !isPressed);
    cursor.classList.toggle('cursor-click', isPressed);
  }

  // ---- Trail particle ----
  function spawnTrailBit(x, y) {
    const bit = document.createElement('div');
    bit.className = 'cursor-trail-bit';
    bit.textContent = Math.random() > 0.5 ? '1' : '0';
    bit.style.left = x + 'px';
    bit.style.top = y + 'px';
    document.body.appendChild(bit);

    const angle = Math.random() * Math.PI * 2;
    const dist = 18 + Math.random() * 28;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const dur = 450 + Math.random() * 350;

    bit.animate(
      [
        { opacity: 0.85, transform: `translate(-50%,-50%) translate(0px,0px) scale(1)` },
        { opacity: 0, transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(0.4)` }
      ],
      { duration: dur, easing: 'ease-out', fill: 'forwards' }
    ).onfinish = () => bit.remove();
  }
})();

/* ===== SCROLL REVEAL ANIMATIONS ===== */
(function () {
  const elements = document.querySelectorAll('.reveal-element');
  if (elements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.08
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      } else {
        entry.target.classList.remove('revealed');
      }
    });
  }, observerOptions);

  elements.forEach(el => observer.observe(el));
})();

/* ===== THREE.JS 3D HERO SCENE ===== */
(function () {
  const container = document.getElementById('hero3DContainer');
  if (!container) return;

  // Scene setup
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
  mainLight.position.set(5, 8, 5);
  scene.add(mainLight);

  const cyanLight = new THREE.PointLight(0x00ffc8, 3, 20);
  cyanLight.position.set(-4, 2, 2);
  scene.add(cyanLight);

  const blueLight = new THREE.PointLight(0x00a8ff, 3, 20);
  blueLight.position.set(4, -2, 2);
  scene.add(blueLight);

  // Group for all floating objects
  const objectsGroup = new THREE.Group();
  scene.add(objectsGroup);

  // Setup materials
  const cyanMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffc8,
    roughness: 0.15,
    metalness: 0.9,
    emissive: 0x00ffc8,
    emissiveIntensity: 1.6
  });

  const blueMaterial = new THREE.MeshStandardMaterial({
    color: 0x00a8ff,
    roughness: 0.15,
    metalness: 0.9,
    emissive: 0x00a8ff,
    emissiveIntensity: 1.6
  });

  // Create Fallbacks (procedural 3D geometries)
  const torusGeom = new THREE.TorusGeometry(0.7, 0.24, 16, 64);
  const cylinderGeom = new THREE.CylinderGeometry(0.18, 0.18, 1.4, 32);

  // Track models
  const totalModels = 8;
  const models = [];
  let baseRadius = window.innerWidth < 768 ? 3.5 : 7.0;

  // Initialize objects
  for (let i = 0; i < totalModels; i++) {
    const isZero = i % 2 === 0;
    const baseAngle = (i / totalModels) * Math.PI * 2;
    const itemGroup = new THREE.Group();

    // Create fallback mesh
    const geom = isZero ? torusGeom : cylinderGeom;
    const mat = isZero ? cyanMaterial : blueMaterial;
    const fallbackMesh = new THREE.Mesh(geom, mat);
    itemGroup.add(fallbackMesh);

    // Initial position in orbit (perfect circle)
    const x = Math.cos(baseAngle) * baseRadius;
    const y = Math.sin(baseAngle) * baseRadius;
    const z = -12;
    itemGroup.position.set(x, y, z);
    objectsGroup.add(itemGroup);

    models.push({
      type: isZero ? '0' : '1',
      baseAngle,
      group: itemGroup,
      activeMesh: fallbackMesh,
      rotationSpeed: {
        x: 0.4 + Math.random() * 0.5,
        y: 0.5 + Math.random() * 0.5,
        z: 0.3 + Math.random() * 0.4
      },
      isHovered: false,
      spinning: false,
      spinProgress: 0,
      velocity: new THREE.Vector3(0, 0, 0),
      isDragged: false,
      lastDragTime: 0,
      lastPosition: new THREE.Vector3(0, 0, 0),
      state: 'orbit',
      momentumTimer: 0,
      returnProgress: 0
    });
  }

  // Load GLTF Models using THREE.GLTFLoader
  const loader = new THREE.GLTFLoader();

  function replaceWithGLTF(gltf, type) {
    models.forEach(model => {
      if (model.type !== type) return;

      const clone = gltf.scene.clone();
      clone.scale.setScalar(0.9);

      // Preserve original textures and materials entirely, only enable standard shadows
      clone.traverse(child => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Wrap in a pivot group shifted to the model's geometric center
      const pivot = new THREE.Group();
      const box = new THREE.Box3().setFromObject(clone);
      const center = new THREE.Vector3();
      box.getCenter(center);
      clone.position.sub(center); // Translate geometries so center is at local (0, 0, 0)
      pivot.add(clone);

      model.group.remove(model.activeMesh);
      model.group.add(pivot);
      model.activeMesh = pivot;
    });
  }

  // Load 0.glb
  loader.load('models/0.glb',
    (gltf) => {
      replaceWithGLTF(gltf, '0');
      console.log('Successfully loaded model: 0.glb');
    },
    undefined,
    (err) => {
      console.warn('Failed loading 0.glb, using high-tech procedural geometry fallback.', err);
    }
  );

  // Load 1.glb
  loader.load('models/1.glb',
    (gltf) => {
      replaceWithGLTF(gltf, '1');
      console.log('Successfully loaded model: 1.glb');
    },
    undefined,
    (err) => {
      console.warn('Failed loading 1.glb, using high-tech procedural geometry fallback.', err);
    }
  );

  // High-tech binary trail system with smooth radial glow
  function makeTrailTexture(char, colorStr) {
    const canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Add smooth glowing drop shadow to the digit text
    ctx.shadowColor = colorStr;
    ctx.shadowBlur = 20;
    ctx.font = 'bold 64px "Space Mono", monospace';
    ctx.fillStyle = colorStr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 64, 64);

    return new THREE.CanvasTexture(canvas);
  }

  const zeroTrailTex = makeTrailTexture('0', '#00ffc8');
  const oneTrailTex = makeTrailTexture('1', '#00a8ff');
  const trailParticles = [];

  // Raycaster, Mouse pointer & Drag Physics setup
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-9999, -9999);

  let draggedModel = null;
  const dragPlane = new THREE.Plane();
  const dragIntersection = new THREE.Vector3();
  const pointerCoord = new THREE.Vector2();

  let isHoldingBackground = false;
  let backgroundHoldTimer = 0;
  const cursorParticles = [];
  const cursorZPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 12);
  const shakableDOMNodes = Array.from(document.querySelectorAll('.hero-title, .hero-sub, .clock-col, .glass-card, h2.section-title, .nav-logo'));

  function updatePointerCoord(e) {
    const rect = container.getBoundingClientRect();
    pointerCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  window.addEventListener('pointerdown', (e) => {
    updatePointerCoord(e);
    raycaster.setFromCamera(pointerCoord, camera);

    // Collect child meshes of all model groups
    const targets = [];
    models.forEach(m => {
      targets.push(...m.group.children);
    });

    const intersects = raycaster.intersectObjects(targets, true);
    if (intersects.length > 0) {
      let clickedObject = intersects[0].object;
      let clickedModel = null;

      models.forEach(m => {
        clickedObject.traverseAncestors(ancestor => {
          if (ancestor === m.group) clickedModel = m;
        });
        if (clickedObject === m.group) clickedModel = m;
      });

      if (clickedModel) {
        draggedModel = clickedModel;
        draggedModel.isDragged = true;
        draggedModel.state = 'drag';
        draggedModel.lastDragTime = performance.now();
        document.body.style.userSelect = 'none';
        container.classList.add('dragging');

        // Define projection plane at model's current Z depth
        dragPlane.setFromNormalAndCoplanarPoint(
          new THREE.Vector3(0, 0, 1),
          draggedModel.group.position
        );

        if (raycaster.ray.intersectPlane(dragPlane, dragIntersection)) {
          draggedModel.velocity.set(0, 0, 0);
          draggedModel.lastPosition.copy(draggedModel.group.position);
        }
      }
    } else {
      // Don't trigger the black hole if the user is hovering over text
      if (!document.body.classList.contains('text-hovered') && window.innerWidth > 768) {
        if (e.target.closest && !e.target.closest('.hero-content') || e.target === container || e.target.tagName === 'CANVAS') {
          isHoldingBackground = true;
          document.body.classList.add('blackhole-active');
          backgroundHoldTimer = performance.now();
        }
      }
    }
  });

  window.addEventListener('pointermove', (e) => {
    updatePointerCoord(e);
    mouse.copy(pointerCoord); // Sync with hover raycaster

    if (draggedModel && draggedModel.isDragged) {
      raycaster.setFromCamera(pointerCoord, camera);
      if (raycaster.ray.intersectPlane(dragPlane, dragIntersection)) {
        draggedModel.group.position.x = dragIntersection.x;
        draggedModel.group.position.y = dragIntersection.y;

        // Calculate velocity vector for the throw
        draggedModel.velocity.copy(draggedModel.group.position).sub(draggedModel.lastPosition);

        // Cap the speed to keep it controllable
        draggedModel.velocity.clampLength(0, 1.4);

        draggedModel.lastPosition.copy(draggedModel.group.position);
        draggedModel.lastDragTime = performance.now();
      }
    }
  });

  window.addEventListener('pointerup', () => {
    if (draggedModel) {
      draggedModel.isDragged = false;

      // If velocity is meaningful, enter momentum coasting, else pull back directly
      if (draggedModel.velocity.length() > 0.04) {
        draggedModel.state = 'momentum';
        draggedModel.momentumTimer = 45; // Drift for 45 frames (around 0.75 seconds)
      } else {
        draggedModel.state = 'return';
        draggedModel.returnProgress = 0;
      }

      draggedModel = null;
      document.body.style.userSelect = '';
      container.classList.remove('dragging');
    }

    if (isHoldingBackground) {
      isHoldingBackground = false;
      document.body.classList.remove('blackhole-active');
      const holdDuration = performance.now() - backgroundHoldTimer;
      if (holdDuration >= 2000) {
        raycaster.setFromCamera(pointerCoord, camera);
        const intersectPoint = new THREE.Vector3();
        raycaster.ray.intersectPlane(cursorZPlane, intersectPoint);

        for (let i = 0; i < 40; i++) {
          const isZero = Math.random() > 0.5;
          const mat = new THREE.SpriteMaterial({
            map: isZero ? zeroTrailTex : oneTrailTex,
            transparent: true,
            opacity: 1.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          const sprite = new THREE.Sprite(mat);
          sprite.position.copy(intersectPoint);
          const scaleVal = 0.5 + Math.random() * 1.0; // smaller particles
          sprite.scale.set(scaleVal, scaleVal, 1);
          scene.add(sprite);

          const phi = Math.random() * Math.PI * 2;
          const theta = Math.acos((Math.random() - 0.5) * 2);
          const speed = 0.4 + Math.random() * 0.6;
          const vel = new THREE.Vector3(
            Math.sin(theta) * Math.cos(phi),
            Math.sin(theta) * Math.sin(phi),
            Math.cos(theta)
          ).multiplyScalar(speed);

          cursorParticles.push({
            sprite,
            type: 'explode',
            age: 0,
            maxAge: 60 + Math.random() * 30,
            scaleVal,
            velocity: vel
          });
        }
      } else {
        cursorParticles.forEach(p => {
          if (p.type === 'charge') p.maxAge = p.age + 15;
        });
      }
    }
  });

  // Suck-Explode Data Effect State
  let isBinaryEffectActive = false;  // prevents re-clicking
  let isEffectAnimating = false;      // drives the animation loop
  let cooldownReleased = false;
  let effectPhase = 'none'; // 'kickback','suck','charge','explode','recover','none'
  let effectTimer = 0;
  let recoverTimer = 0;
  const accentWord = document.querySelector('.hero-title .accent');

  if (accentWord) {
    accentWord.addEventListener('click', () => {
      if (isBinaryEffectActive) return;

      isBinaryEffectActive = true;
      isEffectAnimating = true;
      cooldownReleased = false;
      effectPhase = 'kickback';
      effectTimer = 0;
      recoverTimer = 0;
      accentWord.classList.add('cooldown');

      models.forEach(model => {
        model.kickStartPos = model.group.position.clone();
        // Kickback direction: push away from center
        const dir = model.group.position.clone().normalize();
        model.kickDir = dir;
        model.state = 'effect';
      });
    });
  }

  // Scroll Sync Easing & Animation loop
  let smoothScrollProgress = 0;
  let rotationOffset = 0;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Update Raycaster
    raycaster.setFromCamera(mouse, camera);

    // Smoothly interpolate scroll progress toward target
    const currentScrollY = window.scrollY;
    const heroHeight = window.innerHeight;
    const targetProgress = Math.max(0, Math.min(1.2, currentScrollY / heroHeight));

    // Smooth lerp (0.05 factor for luxury momentum scroll feel)
    smoothScrollProgress += (targetProgress - smoothScrollProgress) * 0.05;

    // Orbit speed decreases slightly as you scroll past
    const orbitSpeed = 0.16 * (1.0 - Math.min(1.0, smoothScrollProgress * 0.8));
    rotationOffset += 0.005;

    // Process global suck-explode effect state machine
    // isEffectAnimating  = animation is still running (controls model positions/scales)
    // isBinaryEffectActive = prevents re-clicking (released 1s after explosion)
    if (isEffectAnimating) {
      effectTimer++;

      if (effectPhase === 'kickback') {
        // Brief push outward before being sucked in (~0.4s = 24 frames)
        const duration = 24;
        const progress = Math.min(1.0, effectTimer / duration);
        const ease = Math.sin(progress * Math.PI); // bell curve — push out then pull

        models.forEach(model => {
          const pushDist = ease * 2.5;
          model.group.position.copy(model.kickStartPos).addScaledVector(model.kickDir, pushDist);
          model.group.scale.setScalar(1.0);
        });

        if (effectTimer >= duration) {
          effectPhase = 'suck';
          effectTimer = 0;
          models.forEach(model => {
            model.suckStartPos = model.group.position.clone();
          });
        }

      } else if (effectPhase === 'suck') {
        // Pull all models into the center (~0.5s = 30 frames)
        const duration = 30;
        const progress = Math.min(1.0, effectTimer / duration);
        const ease = progress * progress * progress; // ease-in cubic

        models.forEach(model => {
          model.group.position.lerpVectors(model.suckStartPos, new THREE.Vector3(0, 0, -12), ease);
          // Only shrink to 0.3 — still visible while charging
          model.group.scale.setScalar(1.0 - progress * 0.7);
        });

        if (effectTimer >= duration) {
          effectPhase = 'charge';
          effectTimer = 0;
          models.forEach(model => {
            model.group.position.set(0, 0, -12);
            model.group.scale.setScalar(0.3);
          });
        }

      } else if (effectPhase === 'charge') {
        // Twitching charge at center (~1.5s = 90 frames) — scale pulses and scanlines fire
        const duration = 90;
        const progress = Math.min(1.0, effectTimer / duration);

        models.forEach(model => {
          // Subtle position twitch — small jitter, not wild flailing
          model.group.position.set(
            (Math.random() - 0.5) * 0.15,
            (Math.random() - 0.5) * 0.15,
            -12 + (Math.random() - 0.5) * 0.1
          );
          // Scale pulses gently from 0.3 up to ~0.8 max — never full size until explode
          const pulse = 0.3 + progress * 0.35 + Math.sin(effectTimer * 1.2) * 0.05;
          model.group.scale.setScalar(Math.min(0.75, pulse));

          // Occasional tight scanline flash (8% chance, small multiplier)
          if (Math.random() < 0.08) {
            const s = Math.min(0.75, pulse);
            if (Math.random() < 0.5) {
              model.group.scale.set(s * 1.1, 0.04, s * 1.1); // horizontal slice
            } else {
              model.group.scale.set(0.04, s * 1.1, 0.04);    // vertical slice
            }
          }
        });

        if (effectTimer >= duration) {
          effectPhase = 'explode';
          effectTimer = 0;

          models.forEach(model => {
            model.group.position.set(0, 0, -12);
            model.group.scale.setScalar(1.0);

            const phi = Math.random() * Math.PI * 2;
            const theta = Math.acos((Math.random() - 0.5) * 2);
            model.velocity.set(
              Math.sin(theta) * Math.cos(phi),
              Math.sin(theta) * Math.sin(phi),
              Math.cos(theta)
            ).multiplyScalar(0.6 + Math.random() * 0.5);
          });
        }

      } else if (effectPhase === 'explode') {
        const duration = 75; // ~1.25s drift

        models.forEach(model => {
          model.group.position.add(model.velocity);
          model.velocity.multiplyScalar(0.94);
          model.group.scale.setScalar(1.0);
        });

        // Release click-cooldown exactly 1 second (60 frames) after explosion — animation keeps going
        if (!cooldownReleased && effectTimer >= 60) {
          cooldownReleased = true;
          isBinaryEffectActive = false; // allow re-click now
          if (accentWord) accentWord.classList.remove('cooldown');
        }

        if (effectTimer >= duration) {
          effectPhase = 'recover';
          effectTimer = 0;

          models.forEach(model => {
            model.state = 'return';
            model.returnProgress = 0;
          });
        }

      } else if (effectPhase === 'recover') {
        // Spring return physics handles position — wait for all models to settle back to orbit
        let allReturned = true;
        models.forEach(model => {
          if (model.state !== 'orbit') allReturned = false;
        });

        if (allReturned) {
          recoverTimer++;
          if (recoverTimer >= 20) {
            isEffectAnimating = false;
            effectPhase = 'none';
            recoverTimer = 0;
          }
        }
      }
    }

    baseRadius = window.innerWidth < 768 ? 4.2 : 9.5;

    models.forEach((model) => {
      const angle = model.baseAngle + rotationOffset;

      // Perfect circular orbit around the central hero axis (with larger range)
      const currentRadius = baseRadius + smoothScrollProgress * 9.5;
      const bobY = Math.sin(time * 0.8 + model.baseAngle) * 0.25;

      const targetX = Math.cos(angle) * currentRadius;
      const targetY = Math.sin(angle) * currentRadius + bobY;
      const targetZ = -12 + smoothScrollProgress * 26;

      if (model.state === 'orbit') {
        // Locked on standard orbit path
        model.group.position.set(targetX, targetY, targetZ);
        model.velocity.set(0, 0, 0);
      } else if (model.state === 'drag') {
        // Dragging mode updates position directly from mouse events, lock Z to orbit depth
        model.group.position.z = targetZ;
        if (performance.now() - model.lastDragTime > 80) {
          model.velocity.set(0, 0, 0);
        }
      } else if (model.state === 'momentum') {
        // Coasting phase: move model purely by its velocity with smooth deceleration
        model.group.position.x += model.velocity.x;
        model.group.position.y += model.velocity.y;
        model.group.position.z = targetZ; // lock depth

        // Air resistance damping (decay velocity)
        model.velocity.multiplyScalar(0.95);

        model.momentumTimer--;
        if (model.momentumTimer <= 0) {
          model.state = 'return';
          model.returnProgress = 0;
        }
      } else if (model.state === 'return') {
        // Return phase: ease-in spring pull (starts slowly, then pulls fast and snaps back)
        model.returnProgress += 0.02; // completes ease-in over 50 frames

        const t = Math.min(1.0, model.returnProgress);
        // Quadratic ease-in: k increases from 0 to 0.12
        const easedK = Math.pow(t, 2.5) * 0.12;
        const c = 0.135; // Damping/friction for bounce

        // X-axis spring force return
        const forceX = (targetX - model.group.position.x) * easedK;
        model.velocity.x += forceX;
        model.velocity.x *= (1 - c);
        model.group.position.x += model.velocity.x;

        // Y-axis spring force return
        const forceY = (targetY - model.group.position.y) * easedK;
        model.velocity.y += forceY;
        model.velocity.y *= (1 - c);
        model.group.position.y += model.velocity.y;

        // Z-axis spring force return (align depth)
        const forceZ = (targetZ - model.group.position.z) * easedK;
        model.velocity.z += forceZ;
        model.velocity.z *= (1 - c);
        model.group.position.z += model.velocity.z;

        // Transition back to 'orbit' when fully settled and close
        const dist = model.group.position.distanceTo(new THREE.Vector3(targetX, targetY, targetZ));
        if (t >= 1.0 && dist < 0.05 && model.velocity.length() < 0.015) {
          model.state = 'orbit';
        }
      }

      // default alignment: bottom facing the center of the orbit ring (Z rotation)
      model.group.rotation.y = 0;
      model.group.rotation.z = angle - Math.PI / 2;


      // Spawn trail particle behind the 3D model 
      if (Math.random() < 0.28) {
        const mat = new THREE.SpriteMaterial({
          map: model.type === '0' ? zeroTrailTex : oneTrailTex,
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const sprite = new THREE.Sprite(mat);
        sprite.position.copy(model.group.position);

        // Scatter behind the model
        sprite.position.x += (Math.random() - 0.5) * 0.2;
        sprite.position.y += (Math.random() - 0.5) * 0.2;
        sprite.position.z += (Math.random() - 0.5) * 0.2;

        const scaleVal = 2.0 + Math.random() * 1.5;
        sprite.scale.set(scaleVal, scaleVal, 1);

        scene.add(sprite);
        trailParticles.push({
          sprite,
          age: 0,
          maxAge: 100 + Math.floor(Math.random() * 8), // fades
          scaleVal
        });
      }

      // Raycast to check if hovered — also drives grab cursor and hover scale
      if (model.state !== 'effect') {
        const intersects = raycaster.intersectObjects(model.group.children, true);
        const isCurrentlyHovered = intersects.length > 0;

        if (isCurrentlyHovered) {
          if (!model.isHovered) {
            model.isHovered = true;
            // Trigger the spin once per hover entry
            if (!model.spinning) {
              model.spinning = true;
              model.spinProgress = 0;
            }
          }
          // Scale up slightly on hover for tactile feel
          const targetScale = 1.15;
          model.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
        } else {
          model.isHovered = false;
          // Scale back to normal
          const targetScale = 1.0;
          model.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
        }

        // Smooth X-axis spin animation with a beautiful ease-out cubic deceleration
        if (model.spinning) {
          model.spinProgress += 0.015; // Slower, premium spin speed
          if (model.spinProgress >= 1) {
            model.spinProgress = 1;
            model.spinning = false;
          }

          // easeOutCubic: starts fast, slows down smoothly to a complete stop
          const easedProgress = 1 - Math.pow(1 - model.spinProgress, 3);
          model.group.rotation.x = easedProgress * Math.PI * 2;
        } else {
          model.group.rotation.x = 0;
        }
      } else {
        model.isHovered = false;
        model.spinning = false;
        model.group.rotation.x = 0;
      }
    });

    // Update & clean up trail particles
    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.age += 1;
      const ratio = p.age / p.maxAge;

      // Fades out and gets smaller simultaneously
      p.sprite.material.opacity = 0.75 * (1.0 - ratio);
      p.sprite.scale.setScalar(p.scaleVal * (1.0 - ratio));

      // Floating motion (slight lag behind orbit trajectory)
      p.sprite.position.z -= 0.04;

      if (p.age >= p.maxAge) {
        scene.remove(p.sprite);
        p.sprite.material.dispose();
        trailParticles.splice(i, 1);
      }
    }

    // Cursor charge particles logic
    if (isHoldingBackground) {
      const holdTime = performance.now() - backgroundHoldTimer;
      if (holdTime > 200) {
        raycaster.setFromCamera(mouse, camera);
        const intersectPoint = new THREE.Vector3();
        raycaster.ray.intersectPlane(cursorZPlane, intersectPoint);

        const intensity = Math.min(1.0, holdTime / 2000);

        if (Math.random() < intensity * 1.5) { // spawn 1 or 2 per frame at peak
          const isZero = Math.random() > 0.5;
          const mat = new THREE.SpriteMaterial({
            map: isZero ? zeroTrailTex : oneTrailTex,
            transparent: true,
            opacity: 0.0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          const sprite = new THREE.Sprite(mat);

          const angle = Math.random() * Math.PI * 2;
          const radius = 3 + Math.random() * 5 * (1.1 - intensity);
          sprite.position.set(
            intersectPoint.x + Math.cos(angle) * radius,
            intersectPoint.y + Math.sin(angle) * radius,
            intersectPoint.z + (Math.random() - 0.5) * 4
          );
          const scaleVal = 0.4 + Math.random() * 0.8; // smaller particles
          sprite.scale.set(scaleVal, scaleVal, 1);
          scene.add(sprite);

          cursorParticles.push({
            sprite,
            type: 'charge',
            age: 0,
            maxAge: 40 + Math.random() * 20,
            scaleVal,
            velocity: new THREE.Vector3()
          });
        }
      }
    }

    raycaster.setFromCamera(mouse, camera);
    const currentMousePos3D = new THREE.Vector3();
    raycaster.ray.intersectPlane(cursorZPlane, currentMousePos3D);

    for (let i = cursorParticles.length - 1; i >= 0; i--) {
      const p = cursorParticles[i];
      p.age++;
      const ratio = p.age / p.maxAge;

      if (p.type === 'charge') {
        p.sprite.material.opacity = Math.min(0.8, ratio * 2.0);
        const dir = new THREE.Vector3().subVectors(currentMousePos3D, p.sprite.position);
        dir.normalize().multiplyScalar(0.2 + ratio * 0.3);
        p.sprite.position.add(dir);
        p.sprite.scale.setScalar(p.scaleVal * (1.0 - ratio * 0.5));
      } else if (p.type === 'explode') {
        p.sprite.position.add(p.velocity);
        p.velocity.multiplyScalar(0.95);
        p.sprite.material.opacity = 1.0 - ratio;
        p.sprite.scale.setScalar(p.scaleVal * (1.0 - ratio));
      }

      if (p.age >= p.maxAge) {
        scene.remove(p.sprite);
        p.sprite.material.dispose();
        cursorParticles.splice(i, 1);
      }
    }

    // Localized Reality Warp (Black Hole at Cursor)
    let blackhole = document.getElementById('cursor-blackhole');
    if (!blackhole && isHoldingBackground) {
      blackhole = document.createElement('div');
      blackhole.id = 'cursor-blackhole';
      blackhole.style.position = 'fixed';
      blackhole.style.pointerEvents = 'none';
      blackhole.style.borderRadius = '50%';
      blackhole.style.zIndex = '9999';
      blackhole.style.background = 'radial-gradient(circle, rgba(0,0,0,0.9) 10%, rgba(0,0,0,0.2) 60%, transparent 80%)';
      blackhole.style.boxShadow = 'inset 0 0 20px rgba(0,0,0,0.8), 0 0 10px rgba(0, 255, 200, 0.2)';
      blackhole.style.backdropFilter = 'blur(10px) contrast(1.5) brightness(0.8)';
      blackhole.style.WebkitBackdropFilter = 'blur(10px) contrast(1.5) brightness(0.8)';
      blackhole.style.transform = 'translate(-50%, -50%) scale(0)';
      blackhole.style.transition = 'transform 0.15s ease-out, opacity 0.3s ease-out';
      blackhole.style.opacity = '0';
      document.body.appendChild(blackhole);
    }

    if (isHoldingBackground) {
      const holdTime = performance.now() - backgroundHoldTimer;
      if (holdTime > 200 && blackhole) {
        const intensity = Math.min(1.0, holdTime / 2000);

        const originX = (mouse.x * 0.5 + 0.5) * window.innerWidth;
        const originY = (-mouse.y * 0.5 + 0.5) * window.innerHeight;

        // Size grows up to 300px based on intensity
        const size = intensity * 50;
        blackhole.style.width = `${size}px`;
        blackhole.style.height = `${size}px`;
        blackhole.style.left = `${originX}px`;
        blackhole.style.top = `${originY}px`;

        // Exponential shake for the blackhole itself
        const shakeMag = (intensity * intensity) * 8; // 8px max shake
        const shakeX = (Math.random() - 0.5) * shakeMag * 2;
        const shakeY = (Math.random() - 0.5) * shakeMag * 2;

        // Remove transition to allow instant shaking
        blackhole.style.transition = 'none';
        blackhole.style.transform = `translate(calc(-50% + ${shakeX}px), calc(-50% + ${shakeY}px)) scale(1)`;
        blackhole.style.opacity = Math.min(1.0, intensity * 1.5).toString();

        // Locally shake and pull nearby DOM elements
        shakableDOMNodes.forEach(node => {
          const rect = node.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const dx = centerX - originX;
          const dy = centerY - originY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          const pullRadius = 400; // effect radius
          if (dist < pullRadius) {
            const proximity = 1.0 - (dist / pullRadius);
            // Stronger shake for closer elements
            const nodeShake = shakeMag * proximity * 2; 
            const nShakeX = (Math.random() - 0.5) * nodeShake * 2;
            const nShakeY = (Math.random() - 0.5) * nodeShake * 2;
            
            // Pull the element slightly towards the black hole center
            const pullX = -dx * 0.1 * proximity * intensity;
            const pullY = -dy * 0.1 * proximity * intensity;
            
            node.style.transition = 'none';
            node.style.transform = `translate(${nShakeX + pullX}px, ${nShakeY + pullY}px) scale(${1.0 - (0.05 * proximity * intensity)})`;
          } else {
             if (node.style.transform !== '') {
               node.style.transition = 'transform 0.3s ease';
               node.style.transform = '';
             }
          }
        });
      }
    } else {
      if (blackhole && blackhole.style.opacity !== '0') {
        // Shrink and fade out smoothly
        blackhole.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.3s ease';
        blackhole.style.transform = 'translate(-50%, -50%) scale(0)';
        blackhole.style.opacity = '0';
      }
      // Reset all DOM nodes that were pulled/shaken
      shakableDOMNodes.forEach(node => {
        if (node.style.transform !== '') {
          node.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
          node.style.transform = '';
        }
      });
    }

    renderer.render(scene, camera);
  }

  // Handle Resize
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  animate();
})();
