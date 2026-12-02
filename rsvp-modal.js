/* Confirmación de asistencia para Natalia Guadalupe: botón -> opciones en marco -> nombre -> WhatsApp. */
(function () {
  'use strict';
  var PHONE = '525535555549'; // +52 55 3555 5549
  var EVENTO = 'los XV años de Natalia Guadalupe, el sábado 6 de marzo de 2027';
  var FRAME_ID = 'image_2rydow928';
  var attached = false;
  var selected = '';
  function byId(id) { return document.getElementById(id); }

  function attach(api) {
    if (attached) return;
    var frame = api && typeof api.get === 'function' ? api.get(FRAME_ID) : null;
    if (!frame) return;
    attached = true;

    var openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'natalia-rsvp-open';
    openButton.textContent = 'CONFIRMAR POR WHATSAPP';
    openButton.setAttribute('aria-haspopup', 'group');
    openButton.setAttribute('aria-controls', 'natalia-rsvp-choice-panel');

    var panel = document.createElement('div');
    panel.id = 'natalia-rsvp-choice-panel';
    panel.className = 'natalia-rsvp-choice-panel';
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-label', 'Selecciona tu respuesta');
    panel.setAttribute('aria-hidden', 'true');

    var yes = document.createElement('button');
    yes.type = 'button'; yes.className = 'natalia-rsvp-option';
    yes.textContent = 'Sí, asistiré'; yes.setAttribute('data-rsvp-choice', 'si');
    var no = document.createElement('button');
    no.type = 'button'; no.className = 'natalia-rsvp-option';
    no.textContent = 'No podré asistir'; no.setAttribute('data-rsvp-choice', 'no');
    panel.appendChild(yes); panel.appendChild(no);
    frame.appendChild(openButton); frame.appendChild(panel);

    var modal = byId('natalia-rsvp-modal');
    var close = byId('natalia-rsvp-close');
    var name = byId('natalia-rsvp-name');
    var send = byId('natalia-rsvp-send');
    var feedback = byId('natalia-rsvp-feedback');
    var selectedCopy = byId('natalia-rsvp-selected');

    /* Sin bloquear el scroll del cuerpo: overflow:hidden hacía saltar la página al inicio y
       position:fixed provocaba desplazamientos al enfocar el campo. El fondo del modal cubre la
       pantalla y contiene su propio desplazamiento; al cerrar se restaura la posición por si acaso. */
    var savedY = 0, locked = false;
    function lockScroll() {
      if (locked) return;
      locked = true;
      savedY = window.pageYOffset || document.documentElement.scrollTop || 0;
    }
    function unlockScroll() {
      if (!locked) return;
      locked = false;
      if (Math.abs((window.pageYOffset || 0) - savedY) > 2) window.scrollTo(0, savedY);
    }
    function openNameForm(value) {
      selected = value;
      var answer = value === 'si' ? 'Sí, asistiré' : 'No podré asistir';
      selectedCopy.textContent = 'Tu respuesta: ' + answer + '. Escribe tu nombre para preparar el mensaje.';
      name.value = '';
      feedback.textContent = '';
      feedback.className = 'natalia-rsvp-feedback';
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      lockScroll();
      document.body.classList.add('natalia-rsvp-active');
      window.setTimeout(function () { try { name.focus({ preventScroll: true }); } catch (e) { name.focus(); } }, 70);
    }
    function closeModal() {
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('natalia-rsvp-active');
      unlockScroll();
      try { yes.focus({ preventScroll: true }); } catch (e) { yes.focus(); }
    }
    openButton.addEventListener('click', function (event) {
      event.preventDefault(); event.stopPropagation();
      openButton.hidden = true;
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      try { yes.focus({ preventScroll: true }); } catch (e) { yes.focus(); }
    });
    yes.addEventListener('click', function (event) { event.preventDefault(); event.stopPropagation(); openNameForm('si'); });
    no.addEventListener('click', function (event) { event.preventDefault(); event.stopPropagation(); openNameForm('no'); });
    close.addEventListener('click', closeModal);
    modal.addEventListener('click', function (event) { if (event.target === modal) closeModal(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
    send.addEventListener('click', function () {
      var nombre = String(name.value || '').trim().replace(/\s+/g, ' ');
      if (!selected) return;
      if (nombre.length < 2) {
        feedback.textContent = 'Escribe tu nombre y apellido para identificar tu respuesta.';
        feedback.className = 'natalia-rsvp-feedback is-error';
        name.focus(); return;
      }
      var respuesta = selected === 'si'
        ? 'Confirmo con gusto que SÍ asistiré a ' + EVENTO + '.'
        : 'Lamento informar que NO podré asistir a ' + EVENTO + '.';
      var message = 'Hola, soy ' + nombre + '. ' + respuesta;
      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message);
      var link = document.createElement('a');
      link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      link.style.position = 'fixed'; link.style.left = '-9999px';
      document.body.appendChild(link); link.click(); link.remove();
      feedback.textContent = 'Tu mensaje está listo. En WhatsApp, pulsa Enviar para completar la confirmación.';
      feedback.className = 'natalia-rsvp-feedback is-ok';
    });
  }
  document.addEventListener('wedditstudio:ready', function (event) {
    attach(event.detail || window.WedditStudio || window.InvitaVector);
  }, { once: true });
  if (window.WedditStudio) attach(window.WedditStudio);
})();
