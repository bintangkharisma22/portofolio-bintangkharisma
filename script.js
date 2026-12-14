(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Menu mobile
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Garis bawah navbar saat di-scroll
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  // Tandai menu aktif sesuai bagian yang sedang dilihat
  const links = $$('#menu a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  // Tab pengalaman (mendukung tombol panah)
  const tabs = $$('[role=tab]');
  const pick = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      pick(next); next.focus();
    });
  });

  // Salin email
  const toast = $('#toast');
  const say = msg => {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('show'), 2000);
  };
  $('#copy').addEventListener('click', async e => {
    try {
      await navigator.clipboard.writeText(e.currentTarget.dataset.copy);
      say('Email disalin');
    } catch { say('Gagal menyalin. Salin manual ya.'); }
  });

  // Penampil sertifikat
  const certs = {
    kelas: { t: 'Admin HR: Pengelola Administrasi Karyawan, Kelas.com', img: 'kelas.jpg', pdf: 'assets/sertifikat/kelas-admin-hr.pdf' },
    lkbb:  { t: 'Wakil Ketua Pelaksana, LKBB Bimantara Vol. 2', img: 'lkbb.jpg' },
    pkkmb: { t: 'Koordinator Mentor, PKKMB 2024', img: 'pkkmb.jpg' },
    ldk:   { t: 'Latihan Dasar Kepemimpinan (LDK), anggota BEM', img: 'ldk-bem.jpg' }
  };
  const dlg = $('#viewer');
  let opener = null;
  $$('[data-cert]').forEach(b => b.addEventListener('click', () => {
    const c = certs[b.dataset.cert]; if (!c) return;
    opener = b;
    const src = 'assets/sertifikat/' + c.img;
    $('#v-title').textContent = c.t;
    $('#v-img').src = src; $('#v-img').alt = 'Sertifikat: ' + c.t;
    $('#v-open').href = src;
    const pdf = $('#v-pdf'); pdf.hidden = !c.pdf; if (c.pdf) pdf.href = c.pdf;
    dlg.showModal();
  }));
  $('#v-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { if (opener) opener.focus(); });

  $('#year').textContent = new Date().getFullYear();
})();
