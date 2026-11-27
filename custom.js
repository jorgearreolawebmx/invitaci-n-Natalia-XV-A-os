/* Interacciones personalizadas de la invitación de XV años de Natalia Guadalupe. */
(function () {
  'use strict';

  var CONFIG = {
    song: 'assets/rather_be_instrumental.mp3',
    whatsapp: '525535555549',
    rsvpFrameId: 'image_2rydow928',
    musicImageId: 'image_ji5jltjq5',
    closingSealId: 'image_jirm7zwkm',
    churchUrl: 'https://www.google.com/maps/search/?api=1&query=Parroquia+San+Pio+X,+Av.+Araucarias+75,+Xalapa,+Veracruz',
    hotelUrl: 'https://www.google.com/maps/search/?api=1&query=Hotel+Mision+Xalapa%2C+Av.+20+de+Noviembre+455%2C+Modelo%2C+91040%2C+Xalapa%2C+Veracruz%2C+Mexico'
  };

  function addIntroControls(api, startMusicFromGesture) {
    var introBoard = document.querySelector('#iv-intro .iv-artboard[data-workspace="intro"]');
    var introFrame = document.getElementById('iv-intro-frame');
    if (!introBoard || !introFrame || introBoard.querySelector('.iv-intro-seal-hit')) return;

    function enterInvitation(event) {
      if (event) { event.preventDefault(); event.stopPropagation(); }
      // El primer clic en el sello es un gesto explícito del usuario: el navegador permite iniciar audio aquí.
      if (typeof startMusicFromGesture === 'function') startMusicFromGesture();
      api.open();
    }

    var sealButton = document.createElement('button');
    sealButton.type = 'button';
    sealButton.className = 'iv-intro-seal-hit';
    sealButton.setAttribute('aria-label', 'Toca el sello para abrir la invitación');
    sealButton.title = 'Toca el sello para abrir';
    sealButton.addEventListener('click', enterInvitation);
    introBoard.appendChild(sealButton);

    var hint = document.createElement('p');
    hint.className = 'iv-intro-instruction';
    hint.textContent = 'Toca el sello para abrir';
    introBoard.appendChild(hint);

    var skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'iv-intro-skip';
    skip.textContent = 'Saltar introducción';
    skip.setAttribute('aria-label', 'Saltar la introducción y entrar a la invitación');
    skip.addEventListener('click', function (event) {
      if (typeof startMusicFromGesture === 'function') startMusicFromGesture();
      if (event) { event.preventDefault(); event.stopPropagation(); }
      api.intro.skip();
    });
    introFrame.appendChild(skip);
  }

  function addMusicToggle(api) {
    var icon = api.get(CONFIG.musicImageId);
    var audio = document.getElementById('natalia-background-music');
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = 'natalia-background-music';
      audio.preload = 'none';
      audio.loop = true;
      audio.volume = 0.72;
      audio.dataset.musicSrc = new URL(CONFIG.song, document.baseURI).href;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('aria-hidden', 'true');
      document.body.appendChild(audio);
      // No se descarga la canción durante la portada: se solicita en el primer toque.
    }

    function reflect(playing) {
      if (!icon) return;
      icon.classList.toggle('iv-music-image-playing', playing);
      icon.setAttribute('aria-pressed', playing ? 'true' : 'false');
      icon.setAttribute('aria-label', playing ? 'Desactivar música' : 'Activar música');
      icon.title = playing ? 'Pausar música' : 'Reproducir música';
    }

    function startMusicFromGesture() {
      if (!audio.paused) return;
      var promise;
      try {
        if (!audio.getAttribute('src')) audio.src = audio.dataset.musicSrc;
        promise = audio.play();
      }
      catch (error) {
        reflect(false);
        console.warn('No se pudo iniciar la música:', error);
        return;
      }
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function (error) {
          reflect(false);
          console.warn('El navegador no permitió reproducir la música:', error);
        });
      }
    }

    if (icon && icon.dataset.musicToggleReady !== 'true') {
      icon.dataset.musicToggleReady = 'true';
      icon.classList.add('iv-music-image-toggle');
      icon.setAttribute('role', 'button');
      icon.setAttribute('tabindex', '0');
      icon.setAttribute('aria-label', 'Activar música');
      icon.setAttribute('aria-pressed', 'false');
      icon.title = 'Activar o pausar música';

      function toggleMusic(event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        if (audio.paused) startMusicFromGesture();
        else audio.pause();
      }
      icon.addEventListener('click', toggleMusic);
      icon.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') toggleMusic(event);
      });
    }

    audio.addEventListener('play', function () { reflect(true); });
    audio.addEventListener('pause', function () { reflect(false); });
    audio.addEventListener('ended', function () { reflect(false); });
    audio.addEventListener('error', function () {
      reflect(false);
      if (icon) icon.setAttribute('aria-label', 'No se pudo cargar la música');
      console.error('No se pudo cargar la pista musical:', audio.src);
    });
    document.addEventListener('wedditstudio:close', function () {
      audio.pause();
      try { audio.currentTime = 0; } catch (error) { /* la pista aún puede no tener metadatos */ }
    });
    return startMusicFromGesture;
  }

  function addScrollReveals() {
    var board = document.querySelector('#iv-content .iv-artboard[data-workspace="invitation"]');
    if (!board || board.dataset.nataliaRevealReady === 'true') return;
    board.dataset.nataliaRevealReady = 'true';

    var objects = Array.prototype.slice.call(board.querySelectorAll('.iv-obj'))
      .filter(function (node) { return !node.hidden && node.getAttribute('data-clip-role') !== 'mask'; });

    objects.forEach(function (node) {
      var originalOpacity = parseFloat(node.style.opacity);
      if (!Number.isFinite(originalOpacity)) originalOpacity = 1;
      node.style.setProperty('--iv-reveal-opacity', String(originalOpacity));
      node.classList.add('iv-scroll-reveal');
      node.classList.remove('iv-scroll-visible');
    });

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        // Si varios objetos entran juntos, aparecen en el orden vertical de la invitación.
        entries.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
        entries.forEach(function (entry, index) {
          var node = entry.target;
          if (entry.isIntersecting) {
            node.style.setProperty('--iv-reveal-delay', Math.min(index * 48, 192) + 'ms');
            node.classList.add('iv-scroll-visible');
          } else {
            node.classList.remove('iv-scroll-visible');
            node.style.setProperty('--iv-reveal-delay', '0ms');
          }
        });
      }, { threshold: 0.01, rootMargin: '-7% 0px -7% 0px' });
      objects.forEach(function (node) { observer.observe(node); });
      document.addEventListener('wedditstudio:close', function () {
        // Reinicia las apariciones para que la invitación entre limpia la próxima vez.
        objects.forEach(function (node) { node.classList.remove('iv-scroll-visible'); });
      });
    } else {
      // Compatibilidad con navegadores antiguos, con trabajo agrupado por frame.
      var pending = false;
      function update() {
        pending = false;
        var height = window.innerHeight || 800;
        objects.forEach(function (node) {
          var rect = node.getBoundingClientRect();
          var visible = rect.bottom > height * .07 && rect.top < height * .93;
          node.classList.toggle('iv-scroll-visible', visible);
        });
      }
      function schedule() {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(update);
      }
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      schedule();
    }
  }

  function addLocationGuides(api) {
    var board = document.querySelector('#iv-content .iv-artboard[data-workspace="invitation"]');
    if (!board || board.querySelector('.iv-location-hint')) return;

    var locations = [
      {
        titleId: 'text_1d5krx2kp', addressId: 'text_6kjbq6k24',
        imageId: 'image_vqnehh98n',
        url: CONFIG.churchUrl, label: 'Parroquia San Pío X', fallback: { left: 244.6, top: 3010.4, width: 590.8, height: 393.9 }
      },
      {
        titleId: 'text_s8p6jzubd', addressId: 'text_z54j3fdxk',
        imageId: 'image_zhiazynk8',
        url: CONFIG.hotelUrl, label: 'Salón Cascadas · Hotel Misión', fallback: { left: 253.4, top: 3905.4, width: 573.3, height: 382.2 }
      }
    ];

    locations.forEach(function (location) {
      var title = api.get(location.titleId);
      var address = api.get(location.addressId);
      var illustration = api.get(location.imageId);
      if (!address || !illustration) return;

      function openMap(event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        window.open(location.url, '_blank', 'noopener,noreferrer');
      }
      [title, address].forEach(function (target) {
        if (!target || target.dataset.mapLinkReady === 'true') return;
        target.dataset.mapLinkReady = 'true';
        target.classList.add('iv-location-text-link');
        target.setAttribute('role', 'link');
        target.setAttribute('tabindex', '0');
        target.setAttribute('aria-label', 'Abrir ' + location.label + ' en Google Maps');
        target.title = 'Abrir ubicación en Google Maps';
        target.addEventListener('click', openMap);
        target.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') openMap(event);
        });
      });

      // El gráfico se coloca a la DERECHA de la ilustración. Su flecha ya está
      // orientada hacia la izquierda, por lo que señala directamente al edificio.
      var artLeft = parseFloat(illustration.style.left) || location.fallback.left;
      var artTop = parseFloat(illustration.style.top) || location.fallback.top;
      var artWidth = parseFloat(illustration.style.width) || location.fallback.width;
      var artHeight = parseFloat(illustration.style.height) || location.fallback.height;
      var hintWidth = 205;
      var hintHeight = 112;
      var hintLeft = Math.min(artLeft + artWidth + 8, 1080 - hintWidth - 12);
      var hintTop = artTop + (artHeight - hintHeight) / 2;

      var hint = document.createElement('button');
      hint.type = 'button';
      hint.className = 'iv-location-hint';
      hint.style.left = hintLeft + 'px';
      hint.style.top = hintTop + 'px';
      hint.style.width = hintWidth + 'px';
      hint.style.height = hintHeight + 'px';
      hint.setAttribute('aria-label', 'Toca para abrir ' + location.label + ' en Google Maps');
      hint.title = 'Abrir ' + location.label + ' en Google Maps';

      var hintImage = document.createElement('img');
      hintImage.src = new URL('assets/toca_para_ver_ubicacion_flecha_izquierda.webp', document.baseURI).href;
      hintImage.alt = '';
      hintImage.setAttribute('aria-hidden', 'true');
      hint.appendChild(hintImage);
      hint.addEventListener('click', openMap);
      board.appendChild(hint);

      if ('IntersectionObserver' in window) {
        var active = false, cycle = null, hideTimer = null;
        function flash() {
          hint.classList.add('is-visible');
          if (hideTimer) clearTimeout(hideTimer);
          hideTimer = setTimeout(function () {
            hint.classList.remove('is-visible');
          }, 2600);
        }
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !active) {
              active = true;
              flash();
              cycle = setInterval(flash, 9000);
            } else if (!entry.isIntersecting && active) {
              active = false;
              if (cycle) clearInterval(cycle);
              if (hideTimer) clearTimeout(hideTimer);
              cycle = hideTimer = null;
              hint.classList.remove('is-visible');
            }
          });
        }, { threshold: 0.08, rootMargin: '-8% 0px -8% 0px' });
        observer.observe(illustration);
      } else {
        hint.classList.add('is-visible');
      }
    });
  }

  function addClosingSeal(api) {
    var seal = api.get(CONFIG.closingSealId);
    if (!seal || seal.dataset.closeSealReady === 'true') return;
    seal.dataset.closeSealReady = 'true';
    seal.classList.add('iv-closing-seal');
    seal.setAttribute('role', 'button');
    seal.setAttribute('tabindex', '0');
    seal.setAttribute('aria-label', 'Cerrar la invitación y volver al sobre');
    seal.title = 'Toca el sello para volver al inicio';
    function close(event) {
      if (event) { event.preventDefault(); event.stopPropagation(); }
      if (typeof api.close === 'function') api.close();
    }
    seal.addEventListener('click', close);
    seal.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') close(event);
    });
  }

  function addWhatsAppConfirmation(api) {
    var frame = api.get(CONFIG.rsvpFrameId);
    if (!frame || frame.querySelector('.iv-rsvp-natalia')) return;

    var form = document.createElement('form');
    form.className = 'iv-rsvp-natalia';
    form.setAttribute('aria-label', 'Confirmación de asistencia por WhatsApp');

    var choices = document.createElement('div');
    choices.className = 'iv-rsvp-natalia-choices';
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Selecciona tu respuesta');
    var selected = '';

    function makeChoice(value, text) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'iv-rsvp-choice';
      button.textContent = text;
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', function () {
        selected = value;
        Array.prototype.forEach.call(choices.querySelectorAll('button'), function (other) {
          other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
        });
        details.hidden = false;
        error.textContent = '';
      });
      choices.appendChild(button);
      return button;
    }
    makeChoice('yes', 'Sí, asistiré');
    makeChoice('no', 'No podré asistir');
    form.appendChild(choices);

    var details = document.createElement('div');
    details.className = 'iv-rsvp-natalia-details';
    details.hidden = true;
    var name = document.createElement('input');
    name.type = 'text';
    name.name = 'nombre';
    name.placeholder = 'Escribe tu nombre completo';
    name.autocomplete = 'name';
    name.maxLength = 80;
    name.required = true;
    name.setAttribute('aria-label', 'Tu nombre completo');
    details.appendChild(name);

    var send = document.createElement('button');
    send.type = 'submit';
    send.className = 'iv-rsvp-natalia-send';
    send.textContent = 'Enviar respuesta por WhatsApp';
    details.appendChild(send);
    var error = document.createElement('p');
    error.className = 'iv-rsvp-natalia-error';
    error.setAttribute('role', 'alert');
    details.appendChild(error);
    form.appendChild(details);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      error.textContent = '';
      var guestName = name.value.trim();
      if (!selected) { error.textContent = 'Selecciona si asistirás.'; return; }
      if (!guestName) {
        name.setCustomValidity('Escribe tu nombre para continuar.');
        name.reportValidity();
        name.focus();
        return;
      }
      name.setCustomValidity('');
      var answer = selected === 'yes' ? 'Sí asistiré' : 'No podré asistir';
      var message = 'Hola, soy ' + guestName + '. ' + answer + ' a los XV años de Natalia Guadalupe, el 6 de marzo de 2027. ¡Gracias por la invitación!';
      var url = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(message);
      var link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Abrir WhatsApp con la respuesta preparada');
      link.style.position = 'absolute';
      link.style.width = '1px';
      link.style.height = '1px';
      link.style.opacity = '0';
      link.style.pointerEvents = 'none';
      form.appendChild(link);
      link.click();
      link.remove();
    });
    frame.appendChild(form);
  }

  function setup() {
    var api = window.WedditStudio;
    if (!api || typeof api.get !== 'function') return;
    var startMusicFromGesture = addMusicToggle(api);
    addIntroControls(api, startMusicFromGesture);
    addScrollReveals();
    addLocationGuides(api);
    addClosingSeal(api);
    addWhatsAppConfirmation(api);
    var gallery = document.querySelector('#iv-content [data-galeria]');
    if (gallery) gallery.classList.add('iv-childhood-gallery');
  }

  document.addEventListener('wedditstudio:ready', setup, { once: true });
  if (document.body.classList.contains('iv-ready')) setup();
})();
