'use strict';

/* ===== CONFIGURACIÓN DEL FORMULARIO =====
   Opción 1 (recomendada): crea un formulario en https://formspree.io y pega su ID.
     Si tu dirección es https://formspree.io/f/abcdwxyz, el ID es "abcdwxyz".
   Opción 2: escribe un correo. Al enviar se abrirá la app de correo del visitante.
     Ojo: ese correo queda visible para cualquiera.
   Si ambos están vacíos, el formulario no se muestra. */
const FORMSPREE_ID = 'mnpvoegl';
const CORREO = '';

const root = document.documentElement;
const $ = (s) => document.querySelector(s);
root.classList.add('js');

/* ----- Tema claro / oscuro ----- */
const themeBtn = $('.theme-btn');
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
const paintThemeBtn = () => {
  themeBtn.textContent = isDark() ? 'Claro' : 'Oscuro';
  themeBtn.setAttribute('aria-label', isDark() ? 'Modo claro' : 'Modo oscuro');
  const color = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = color; });
};
themeBtn.hidden = false;
themeBtn.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('tema', root.dataset.theme); } catch { /* sin almacenamiento */ }
  paintThemeBtn();
});
systemDark.addEventListener('change', paintThemeBtn);
paintThemeBtn();

/* ----- Menú en celular ----- */
const menuBtn = $('.menu-btn');
const nav = $('#menu');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
};
menuBtn.hidden = false;
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});

/* ----- Diagrama de Alertas Vecinales (cifras medidas en docs/fase3 del repo) ----- */
const demo = $('.demo');
if (demo) {
  const textos = {
    ninguna: 'NGINX reparte las peticiones entre dos copias de la aplicación. Se escribe en la base primaria y se lee de la réplica.',
    app: 'NGINX manda todo a app-2. En mi prueba hubo 0 errores en 161 lecturas; solo 3 tardaron unos 2 segundos mientras se detectaba la caída.',
    base: 'Un script que ejecuto a mano convierte la réplica en la nueva base primaria. Con la réplica al día, el sistema volvió en 6,8 segundos y sin perder datos.',
  };
  const controls = demo.querySelector('.demo-controls');
  controls.hidden = false;
  controls.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const falla = btn.dataset.set;
    demo.dataset.falla = falla;
    controls.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    demo.querySelector('.replica-label').textContent = falla === 'base' ? 'Nueva primaria' : 'Réplica';
    demo.querySelector('figcaption').textContent = textos[falla];
  });
}

/* ----- Formulario ----- */
const form = $('#form');
if (FORMSPREE_ID || CORREO) {
  form.hidden = false;
  $('#form-off').hidden = true;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = $('#form-status');
  const button = form.querySelector('button');
  const data = new FormData(form);

  if (!FORMSPREE_ID) {
    const asunto = encodeURIComponent(`Contacto desde el portafolio: ${data.get('nombre')}`);
    const cuerpo = encodeURIComponent(`${data.get('mensaje')}\n\n${data.get('nombre')}\n${data.get('email')}`);
    location.href = `mailto:${CORREO}?subject=${asunto}&body=${cuerpo}`;
    status.textContent = 'Se abrirá tu aplicación de correo para que envíes el mensaje.';
    return;
  }

  button.disabled = true;
  status.textContent = 'Enviando…';
  try {
    const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
      method: 'POST', body: data, headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = 'Mensaje enviado. Te responderé al correo que dejaste.';
  } catch {
    status.textContent = 'No se pudo enviar el mensaje. Tu texto sigue aquí: revisa tu conexión e inténtalo de nuevo.';
  } finally {
    button.disabled = false;
  }
});
