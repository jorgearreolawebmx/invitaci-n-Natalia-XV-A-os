/* Natalia Guadalupe · XV años
 * - El logo de Amazon es un enlace real (<a>) al registro de regalos, en pestaña nueva.
 * - El sello final regresa a la portada (sobre cerrado), lista para volver a abrirse.
 */
(function () {
  'use strict';
  var AMAZON_URL = 'https://www.amazon.com.mx/registries/gl/guest-view/1EWAGEAP6MLWH?ref_=cm_sw_r_mwn_ggr-subnav-share_2DKH0Q36JXGPGT8NN3GX&language=en-US';
  var AMAZON_ID = 'image_52hbz9lu3';
  var SEAL_ID = 'image_jirm7zwkm';
  var INTRO_SEAL_ID = 'intro_seal_touch';
  var attached = false;

  /* ---------- Amazon: el <img> del logo pasa a estar dentro de un enlace real ---------- */
  function setupAmazon(api) {
    var box = api.get(AMAZON_ID);
    if (!box) return;
    var img = box.querySelector('img');
    if (!img) return;
    var link = document.createElement('a');
    link.className = 'natalia-amazon-link';
    link.href = AMAZON_URL;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', 'Abrir la mesa de regalos de Natalia en Amazon (pestaña nueva)');
    img.alt = 'Amazon';
    img.removeAttribute('style');           // el enlace ocupa toda la caja; el logo se ajusta sin deformarse
    link.appendChild(img);
    box.appendChild(link);
  }

  /* ---------- Indicación breve sobre el sello ---------- */
  function setupSealHint(api, seal) {
    var o = null, layers = (api.design && api.design.workspaces && api.design.workspaces.invitation.layers) || [];
    layers.forEach(function (l) { (l.objects || []).forEach(function (x) { if (x.id === SEAL_ID) o = x; }); });
    if (!o || !seal.parentNode) return;
    var hint = document.createElement('p');
    hint.className = 'natalia-seal-hint iv-obj natalia-scroll-reveal nr-text';
    hint.textContent = 'Toca el sello para volver al inicio';
    hint.style.top = (o.y - 95) + 'px';
    seal.parentNode.insertBefore(hint, seal);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { hint.classList.toggle('is-visible', e.isIntersecting); });
      }, { threshold: 0.1 }).observe(hint);
    } else hint.classList.add('is-visible');
  }

  /* ---------- Sello final: regresa directamente a la portada (sobre cerrado), sin animación de cierre ---------- */
  function backToCover(api) {
    if (!api.isOpen()) return;
    api.close();                                        // portada visible, scroll al inicio, música en pausa
    var opener = api.get(INTRO_SEAL_ID);
    if (opener && opener.focus) try { opener.focus({ preventScroll: true }); } catch (e) { /* sin foco */ }
  }

  function setupSeal(api) {
    var seal = api.get(SEAL_ID);
    if (!seal) return;
    seal.setAttribute('role', 'button');
    seal.setAttribute('tabindex', '0');
    seal.setAttribute('aria-label', 'Volver al inicio de la invitación');
    seal.setAttribute('title', 'Volver al inicio');
    var img = seal.querySelector('img');
    if (img) img.alt = 'Sello de cera con la N de Natalia';
    seal.addEventListener('click', function (event) { event.preventDefault(); backToCover(api); });
    seal.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); backToCover(api); }
    });
    setupSealHint(api, seal);
  }

  function attach(api) {
    if (attached || !api || typeof api.get !== 'function') return;
    attached = true;
    setupAmazon(api);
    setupSeal(api);
    var opener = api.get(INTRO_SEAL_ID);
    if (opener) opener.setAttribute('aria-label', 'Abrir la invitación');
  }
  document.addEventListener('wedditstudio:ready', function (event) {
    attach(event.detail || window.WedditStudio || window.InvitaVector);
  }, { once: true });
  if (window.WedditStudio) attach(window.WedditStudio);
})();
