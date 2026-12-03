(() => {
  'use strict';

  // SUPABASE CONFIGURATION
  const SUPABASE_URL = 'https://jltpgogfehkeovyypvou.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_fVGLmpMVM2ATu3iJIwjmjQ_oQJBRaGI';

  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );


  /* ========================================================================
     1. DEEP SPACE CANVAS (TWINKLING STARS, SHOOTING STARS & CONSTELLATION)
     ======================================================================== */
  function initSpaceCanvas() {
    const canvas = document.getElementById('space-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let meteors = [];
    const mouse = { x: -9999, y: -9999, active: false };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createStars();
    }

    function createStars() {
      const count = Math.min(220, Math.max(90, Math.floor((width * height) / 8500)));
      stars = Array.from({ length: count }, () => {
        const depth = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 0.6 + depth * 1.6,
          alpha: 0.25 + Math.random() * 0.65,
          twinkleSpeed: 0.008 + Math.random() * 0.02,
          twinklePhase: Math.random() * Math.PI * 2,
          driftY: 0.04 + depth * 0.14,
          depth,
          hue: Math.random() > 0.78 ? '125, 211, 252' : '226, 232, 240'
        };
      });
    }

    function spawnMeteor() {
      const startX = Math.random() * width * 0.9 + width * 0.1;
      const startY = Math.random() * height * 0.35;
      const speed = 7 + Math.random() * 5;
      const angle = (Math.PI / 180) * (130 + Math.random() * 18);

      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 90 + Math.random() * 70,
        alpha: 1
      });
    }

    function renderFrame() {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        s.twinklePhase += s.twinkleSpeed;
        s.y -= s.driftY;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }

        const parallaxX = mouse.active ? ((mouse.x - width / 2) / width) * 18 * s.depth : 0;
        const parallaxY = mouse.active ? ((mouse.y - height / 2) / height) * 18 * s.depth : 0;
        const px = s.x + parallaxX;
        const py = s.y + parallaxY;

        const currentAlpha = Math.max(0.12, Math.min(1, s.alpha + Math.sin(s.twinklePhase) * 0.25));

        ctx.beginPath();
        ctx.arc(px, py, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.hue}, ${currentAlpha})`;
        ctx.fill();

        if (mouse.active && s.depth > 0.55) {
          const dx = mouse.x - px;
          const dy = mouse.y - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 130) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (Math.random() < 0.012 && meteors.length < 3) {
        spawnMeteor();
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        const mag = Math.hypot(m.vx, m.vy);
        const tailX = m.x - (m.vx / mag) * m.length;
        const tailY = m.y - (m.vy / mag) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(224, 242, 254, ${m.alpha})`);
        grad.addColorStop(0.35, `rgba(56, 189, 248, ${m.alpha * 0.7})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(m.x, m.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${m.alpha})`;
        ctx.fill();

        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.016;

        if (m.alpha <= 0 || m.x < -150 || m.y > height + 150) {
          meteors.splice(i, 1);
        }
      }

      requestAnimationFrame(renderFrame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    });
    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    resize();
    requestAnimationFrame(renderFrame);
  }

  /* ========================================================================
     2. TYPEWRITER ANIMATION
     ======================================================================== */
  function initTypewriter() {
    const target = document.getElementById('typewriter-text');
    if (!target) return;

    const roles = [
      'Junior Developer',
      'Frontend Enthusiast',
      'UI/UX Explorer',
      'Creative Coder'
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function tick() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        charIndex = Math.max(0, charIndex - 1);
      } else {
        charIndex = Math.min(currentRole.length, charIndex + 1);
      }

      target.textContent = currentRole.slice(0, charIndex);

      let delay = isDeleting ? 48 : 88;

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        delay = 1750;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 380;
      }

      setTimeout(tick, delay);
    }

    tick();
  }

  /* ========================================================================
     3. NAVBAR SCROLL STATE, ACTIVE LINKS & MOBILE MENU
     ======================================================================== */
  function initNavbar() {
    const navbar = document.querySelector('.floating-navbar');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

    const sectionIds = ['home', 'about', 'experience', 'projects', 'comments', 'contact'];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function updateActiveSection() {
      const scrollY = window.scrollY;
      if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 36);
      }

      const probe = scrollY + window.innerHeight * 0.35;
      let activeId = 'home';

      for (const sec of sections) {
        const top = sec.getBoundingClientRect().top + scrollY;
        if (probe >= top) {
          activeId = sec.id;
        }
      }

      for (const link of navLinks) {
        link.classList.toggle('active', link.dataset.section === activeId);
      }
    }

    function setMobileMenu(open) {
      if (!mobileToggle || !mobileMenu) return;
      mobileToggle.classList.toggle('open', open);
      mobileMenu.classList.toggle('open', open);
      mobileToggle.setAttribute('aria-expanded', String(open));
      mobileMenu.setAttribute('aria-hidden', String(!open));
    }

    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        const isOpen = mobileMenu?.classList.contains('open');
        setMobileMenu(!isOpen);
      });
    }

    for (const link of mobileLinks) {
      link.addEventListener('click', () => setMobileMenu(false));
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
  }

  /* ========================================================================
     4. SCROLL REVEAL & ANIMATED STATISTICS COUNTERS
     ======================================================================== */
  function initScrollEffects() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.counter');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.04 }
    );

    reveals.forEach((el) => revealObserver.observe(el));

    function animateCounter(el) {
      const target = Number(el.dataset.target || 0);
      const duration = 1400;
      const start = performance.now();

      function step(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ========================================================================
     5. PROFILE FALLBACK, PROJECT MODAL, EMAIL COPY & CONTACT FORM
     ======================================================================== */
  function initInteractions() {
    const profileImg = document.getElementById('profile-image');
    if (profileImg) {
      profileImg.addEventListener('error', () => {
        profileImg.style.display = 'none';
        profileImg.parentElement?.classList.add('img-error');
      });
    }

    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const copyBtn = document.getElementById('copy-email-btn');
    const copyPill = document.getElementById('copy-pill');
    if (copyBtn && copyPill) {
      copyBtn.addEventListener('click', async () => {
        const email = copyBtn.dataset.email || '';
        try {
          await navigator.clipboard.writeText(email);
          copyPill.textContent = 'Tersalin!';
        } catch {
          copyPill.textContent = email;
        }
        setTimeout(() => {
          copyPill.textContent = 'Salin';
        }, 2000);
      });
    }

    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    if (form && feedback) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('sender-name');
        const sender = nameInput ? nameInput.value.trim() : 'Pengunjung';
        feedback.textContent = `Terima kasih, ${sender}! Sinyal pesan Anda berhasil diterima.`;
        form.reset();
      });
    }

    const projectsData = {
      astrodash: {
        kicker: 'MISI // 2025',
        title: 'AstroDash Analytics',
        description:
          'Dashboard analitik modern untuk memantau trafik, konversi, dan performa layanan secara real-time.',
        features: [
          'Grafik interaktif dengan filter rentang waktu dinamis',
          'Komponen kartu KPI modular dan responsif di desktop maupun mobile',
          'Optimasi rendering ringan dengan state management terstruktur'
        ],
        tags: ['React', 'Chart.js', 'Tailwind CSS', 'REST API']
      },
      'nebula-task': {
        kicker: 'MISI // 2024',
        title: 'Nebula Task Planner',
        description:
          'Aplikasi manajemen produktivitas harian bergaya kanban bertema ruang angkasa yang membantu mengatur prioritas belajar dan proyek coding.',
        features: [
          'Drag-and-drop antar kolom status (Backlog, In Orbit, Completed)',
          'Timer fokus Pomodoro terintegrasi dengan notifikasi visual',
          'Persistensi otomatis di browser menggunakan LocalStorage'
        ],
        tags: ['Vanilla JavaScript', 'CSS Grid', 'LocalStorage']
      },
      'cosmos-api': {
        kicker: 'MISI // 2024',
        title: 'Cosmos Explorer API',
        description:
          'Aplikasi web eksplorasi astronomi yang menyajikan foto antariksa harian, fakta planet, dan simulasi orbit sederhana berbasis HTML5 Canvas.',
        features: [
          'Integrasi API publik astronomi dengan caching sisi klien',
          'Pencarian dan filter kategori objek luar angkasa secara instan',
          'Animasi latar bintang dan transisi kartu yang halus'
        ],
        tags: ['HTML5', 'Fetch API', 'Canvas 2D', 'Responsive UI']
      }
    };

    const modal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    const modalKicker = document.getElementById('modal-kicker');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-description');
    const modalFeatures = document.getElementById('modal-features');
    const modalTags = document.getElementById('modal-tags');

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.project-detail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.project;
        const item = key ? projectsData[key] : null;
        if (!item || !modal) return;

        if (modalKicker) modalKicker.textContent = item.kicker;
        if (modalTitle) modalTitle.textContent = item.title;
        if (modalDesc) modalDesc.textContent = item.description;

        if (modalFeatures) {
          modalFeatures.innerHTML = item.features
            .map((feat) => `<li>${feat}</li>`)
            .join('');
        }

        if (modalTags) {
          modalTags.innerHTML = item.tags
            .map((tag) => `<span>${tag}</span>`)
            .join('');
        }

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
      });
    });

    modalClose?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal?.classList.contains('open')) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     6. INTERACTIVE COMMENTS / GUESTBOOK (LOCALSTORAGE PERSISTENT)
     ======================================================================== */
      
function initComments() {
  const form = document.querySelector('#comment-form');
  const nameInput = document.querySelector('#comment-name');
  const roleInput = document.querySelector('#comment-role');
  const bodyInput = document.querySelector('#comment-body');
  const feedback = document.querySelector('#comment-feedback');
  const commentsList = document.querySelector('#comments-list');
  const commentCount = document.querySelector('#comment-count');

  const reactionChips = document.querySelectorAll('.reaction-chip');
  const sortButtons = document.querySelectorAll('.sort-btn');

  let selectedReaction = '🚀 Keren';
  let currentSort = 'newest';
  let comments = [];

  if (!form || !commentsList) {
    console.error('Elemen komentar tidak ditemukan.');
    return;
  }

  reactionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      reactionChips.forEach(item => item.classList.remove('active'));
      chip.classList.add('active');
      selectedReaction = chip.dataset.reaction || chip.textContent.trim();
    });
  });

  sortButtons.forEach(button => {
    button.addEventListener('click', () => {
      sortButtons.forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      currentSort = button.dataset.sort || 'newest';
      renderComments();
    });
  });

  function renderComments() {
    commentsList.innerHTML = '';

    const sorted = [...comments];

    if (currentSort === 'popular') {
      sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else {
      sorted.sort((a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
      );
    }

    if (commentCount) {
      commentCount.textContent = comments.length;
    }

    if (sorted.length === 0) {
      commentsList.textContent = 'Belum ada komentar. Jadilah yang pertama!';
      return;
    }

    sorted.forEach(comment => {
      const card = document.createElement('div');
      card.className = 'comment-card';

      const header = document.createElement('div');
      header.className = 'comment-header';

      const name = document.createElement('strong');
      name.textContent = comment.name;

      const role = document.createElement('span');
      role.textContent = comment.role || 'Pengunjung';

      header.append(name, role);

      const reaction = document.createElement('div');
      reaction.textContent = comment.reaction || '🚀 Keren';

      const body = document.createElement('p');
      body.textContent = comment.body;

      const date = document.createElement('small');
      date.textContent = new Date(comment.created_at).toLocaleString('id-ID');

      const likeButton = document.createElement('button');
      likeButton.type = 'button';
      likeButton.textContent = `❤️ ${comment.likes || 0}`;

      
likeButton.addEventListener('click', async () => {
  const newLikes = (comment.likes || 0) + 1;

  const { error } = await supabaseClient
    .from('comments')
    .update({ likes: newLikes })
    .eq('id', comment.id);

  if (error) {
    console.error('Gagal menyimpan like:', error);
    alert('Like gagal disimpan!');
    return;
  }

  comment.likes = newLikes;
  renderComments();
});

      card.append(header, reaction, body, date, likeButton);
      commentsList.appendChild(card);
    });
  }

  async function loadComments() {
    commentsList.textContent = 'Memuat komentar...';

    const { data, error } = await supabaseClient
      .from('comments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      commentsList.textContent = 'Gagal memuat komentar.';
      return;
    }

    comments = data || [];
    renderComments();
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const role = roleInput ? roleInput.value.trim() : 'Pengunjung';
    const body = bodyInput.value.trim();

    if (!name || !body) {
      if (feedback) feedback.textContent = 'Nama dan komentar wajib diisi.';
      return;
    }

    if (feedback) feedback.textContent = 'Mengirim komentar...';

    const { error } = await supabaseClient
      .from('comments')
      .insert([{
        name,
        role: role || 'Pengunjung',
        reaction: selectedReaction,
        body
      }]);

    if (error) {
      console.error(error);
      if (feedback) feedback.textContent = 'Gagal mengirim komentar.';
      return;
    }

    form.reset();

    if (feedback) feedback.textContent = 'Komentar berhasil dikirim!';
    await loadComments();
  });

  loadComments();
}

  initSpaceCanvas();
  initTypewriter();
  initNavbar();
  initScrollEffects();
  initInteractions();
  initComments();
})();
