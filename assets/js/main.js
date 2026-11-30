/* GBlock modular prototype - design review follow-up */
import { mountHeroCube } from './hero-cube.js';

(function () {
  'use strict';

  var ROUTES = ['identity', 'participate', 'discover', 'trust', 'ecosystem', 'join'];
  var MOBILE_ROUTES = ROUTES.concat(['contacts']);
  var LABELS = {
    identity: 'IDENTITY', participate: 'PARTICIPATE', discover: 'DISCOVER',
    trust: 'TRUST', ecosystem: 'ECOSYSTEM', join: 'JOIN', contacts: 'CONTACTS'
  };
  var ALIASES = {
    top: 'identity', intro: 'identity', overview: 'identity', launcher: 'identity',
    participation: 'participate', opportunities: 'discover', products: 'discover',
    index: 'identity', home: 'identity'
  };
  var ANCHORS = {
    faq: 'join', 'faq-what': 'join', 'faq-market': 'join', 'faq-different': 'join',
    'faq-access': 'join', 'faq-path': 'join', 'faq-cost': 'join', 'faq-techhy': 'join',
    'faq-contact': 'join', 'faq-buy-sell': 'join', 'faq-private': 'join',
    'faq-exchange': 'join', scoring: 'discover', reputation: 'trust', transparency: 'trust',
    'sample-data-room': 'discover', 'sample-score': 'discover', 'catalog-sample': 'discover',
    'axis-status': 'trust', 'axis-trust': 'trust', 'axis-reputation': 'trust',
    'eco-ambassador': 'ecosystem', 'eco-residency': 'ecosystem', 'eco-future': 'ecosystem',
    'eco-glabs': 'ecosystem', 'eco-gpulse': 'ecosystem', 'eco-gvoice': 'ecosystem', 'eco-gfit': 'ecosystem'
  };

  var header = document.getElementById('site-header');
  var nav = document.getElementById('global-nav');
  var navToggle = document.getElementById('nav-toggle');
  var menuBackdrop = document.getElementById('menu-backdrop');
  var navSignin = document.getElementById('nav-signin');
  var indicator = document.getElementById('screen-indicator');
  var announcer = document.getElementById('route-announcer');
  var brandLink = document.getElementById('brand-link');
  var main = document.getElementById('main');
  var grid = document.getElementById('participate-grid');
  var contactsDrawer = document.getElementById('contacts-drawer');
  var contactsToggle = document.getElementById('contacts-toggle');
  var drawerClose = document.getElementById('drawer-close');
  var backdrop = document.getElementById('drawer-backdrop');
  var toast = document.getElementById('toast');
  var toastTimer;

  var mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 900px)') : { matches: false };
  var state = { screen: null, activeModule: null, transitionTimer: null, swipeTimer: null };
  var initialRender = true;

  function isMobile() { return mobileQuery.matches; }

  function normalize(value) {
    var id = String(value || '').replace(/^#/, '').toLowerCase();
    if (ALIASES[id]) return ALIASES[id];
    if (MOBILE_ROUTES.indexOf(id) !== -1) return id;
    if (ANCHORS[id]) return ANCHORS[id];
    return null;
  }

  function closeNav(options) {
    var opts = options || {};
    if (!nav || !navToggle) return;
    var wasOpen = nav.classList.contains('is-open');
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
    if (menuBackdrop) menuBackdrop.hidden = true;
    if (opts.focusToggle && wasOpen) navToggle.focus();
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 3600);
  }

  function showScreen(route, options) {
    var opts = options || {};
    var target = route || 'identity';
    MOBILE_ROUTES.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.toggle('is-active', id === target);
    });

    var index = MOBILE_ROUTES.indexOf(target);
    if (index < 0) index = 0;
    var total = isMobile() ? MOBILE_ROUTES.length : ROUTES.length;
    var name = LABELS[target] || target.toUpperCase();
    var displayName = name.charAt(0) + name.slice(1).toLowerCase();
    document.title = displayName + ' — GBlock';
    if (indicator) indicator.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + ' · ' + name;
    if (announcer) announcer.textContent = name + ' screen';

    if (nav) {
      [].forEach.call(nav.querySelectorAll('[data-route]'), function (link) {
        if (link.getAttribute('data-route') === target) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }

    state.screen = target;
    closeNav();
    if (main) main.scrollTop = 0;

    if (main && opts.direction && isMobile()) {
      window.clearTimeout(state.swipeTimer);
      main.classList.remove('swipe-next', 'swipe-prev');
      void main.offsetWidth;
      main.classList.add(opts.direction === 'prev' ? 'swipe-prev' : 'swipe-next');
      state.swipeTimer = window.setTimeout(function () {
        if (main) main.classList.remove('swipe-next', 'swipe-prev');
      }, 320);
    }

    if (opts.focus !== false) {
      var targetEl = document.getElementById(target);
      if (targetEl) {
        targetEl.setAttribute('tabindex', '-1');
        try { targetEl.focus({ preventScroll: true }); } catch (e) { targetEl.focus(); }
      }
    }

    if (opts.scrollTo) {
      window.requestAnimationFrame(function () {
        var el = document.getElementById(opts.scrollTo);
        if (el && main) {
          var rect = el.getBoundingClientRect();
          var host = main.getBoundingClientRect();
          main.scrollTop = Math.max(0, main.scrollTop + rect.top - host.top - 12);
        }
        if (el) {
          var details = el.tagName === 'DETAILS' ? el : el.closest('details');
          if (details) details.open = true;
          if (opts.focus !== false) {
            var focusTarget = details ? details.querySelector('summary') : el;
            if (focusTarget && focusTarget.focus) {
              if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
              try { focusTarget.focus({ preventScroll: true }); } catch (e) { focusTarget.focus(); }
            }
          }
        }
      });
    }
  }

  function setHash(hash, replace) {
    var next = '#' + hash;
    if (window.location.hash === next) return;
    if (replace && window.history.replaceState) window.history.replaceState({ route: hash }, '', next);
    else if (window.history.pushState) window.history.pushState({ route: hash }, '', next);
    else window.location.hash = hash;
  }

  function navigate(route, options) {
    var opts = options || {};
    showScreen(route, opts);
    setHash(route, !!opts.replace);
  }

  function scrollTarget(raw) { return document.getElementById(raw) ? raw : null; }

  function syncFromHash() {
    var focus = !initialRender;
    initialRender = false;
    var raw = window.location.hash.replace(/^#/, '');

    if (raw === 'contacts') {
      if (isMobile()) showScreen('contacts', { focus: focus });
      else navigate('identity', { replace: true, focus: focus });
      return;
    }
    if (!raw || raw === 'launcher' || raw === 'home' || raw === 'top') {
      navigate('identity', { replace: true, focus: focus });
      return;
    }

    var route = normalize(raw);
    if (!route) {
      showScreen('identity', { focus: focus });
      return;
    }
    if (ALIASES[raw]) setHash(route, true);
    showScreen(route, { focus: focus, scrollTo: scrollTarget(raw) });
  }

  function focusModuleToggle(number) {
    if (!grid || !number) return;
    var toggle = grid.querySelector('.pmodule[data-module="' + number + '"] .pmodule__toggle');
    if (!toggle || !toggle.focus) return;
    try { toggle.focus({ preventScroll: true }); } catch (e) { toggle.focus(); }
  }

  function clearModule(reason, restoreTo) {
    if (!grid) return;
    state.activeModule = null;
    grid.setAttribute('data-active', '');
    [].forEach.call(grid.querySelectorAll('.pmodule'), function (module) {
      module.classList.remove('is-active');
      var toggle = module.querySelector('.pmodule__toggle');
      var detail = module.querySelector('.pmodule__detail');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      if (detail) detail.hidden = true;
    });
    if (restoreTo) focusModuleToggle(restoreTo);
    if (reason !== 'silent' && announcer) announcer.textContent = 'Participate composition reset';
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function captureModuleRects() {
    var rects = {};
    [].forEach.call(grid.querySelectorAll('.pmodule'), function (module) {
      rects[module.getAttribute('data-module')] = module.getBoundingClientRect();
    });
    return rects;
  }

  function animateGrid(mutate) {
    if (!grid) return;
    var noMotion = prefersReducedMotion();
    var before = noMotion ? null : captureModuleRects();
    grid.classList.add('is-transitioning');
    mutate();
    if (!noMotion) {
      [].forEach.call(grid.querySelectorAll('.pmodule'), function (module) {
        var first = before[module.getAttribute('data-module')];
        var last = module.getBoundingClientRect();
        if (!first || !last.width || !last.height) return;
        var dx = first.left - last.left;
        var dy = first.top - last.top;
        var sx = first.width / last.width;
        var sy = first.height / last.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
        var inverted = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
        module.style.transformOrigin = 'top left';
        function reset() {
          module.style.transform = '';
          module.style.transformOrigin = '';
        }
        if (module.animate) {
          var animation = module.animate(
            [{ transform: inverted }, { transform: 'none' }],
            { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }
          );
          if (animation.onfinish !== undefined) animation.onfinish = reset;
          else window.setTimeout(reset, 320);
        } else {
          module.style.transform = inverted;
          window.requestAnimationFrame(function () { module.style.transform = ''; });
        }
      });
    }
    window.clearTimeout(state.transitionTimer);
    state.transitionTimer = window.setTimeout(function () {
      if (grid) grid.classList.remove('is-transitioning');
    }, 320);
  }

  function setActiveModule(number) {
    if (!grid) return;
    var n = Number(number);
    if (state.activeModule === n) {
      animateGrid(function () { clearModule('toggle', n); });
      return;
    }
    animateGrid(function () {
      state.activeModule = n;
      grid.setAttribute('data-active', String(n));
      [].forEach.call(grid.querySelectorAll('.pmodule'), function (module) {
        var active = Number(module.getAttribute('data-module')) === n;
        module.classList.toggle('is-active', active);
        var toggle = module.querySelector('.pmodule__toggle');
        var detail = module.querySelector('.pmodule__detail');
        if (toggle) toggle.setAttribute('aria-expanded', String(active));
        if (detail) detail.hidden = !active;
      });
    });
    if (announcer) {
      var title = grid.querySelector('.pmodule.is-active .pmodule__title');
      announcer.textContent = title ? title.textContent + ' module expanded' : 'Module expanded';
    }
  }

  if (grid) {
    [].forEach.call(grid.querySelectorAll('.pmodule__toggle'), function (button) {
      button.addEventListener('click', function () {
        var module = button.closest('.pmodule');
        setActiveModule(module ? module.getAttribute('data-module') : null);
      });
    });
    [].forEach.call(grid.querySelectorAll('[data-collapse]'), function (button) {
      button.addEventListener('click', function (event) {
        event.stopPropagation();
        var module = button.closest('.pmodule');
        var number = module ? module.getAttribute('data-module') : null;
        animateGrid(function () { clearModule('collapse', number); });
      });
    });
    grid.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.activeModule) {
        var module = event.target.closest ? event.target.closest('.pmodule') : null;
        var number = module ? module.getAttribute('data-module') : state.activeModule;
        event.stopPropagation();
        animateGrid(function () { clearModule('escape', number); });
      }
    });
  }

  function setDrawer(open, syncHash) {
    if (!contactsDrawer) return;
    if (isMobile()) open = false;
    var changed = contactsDrawer.classList.contains('is-open') !== open;
    contactsDrawer.classList.toggle('is-open', open);
    if (contactsToggle) contactsToggle.setAttribute('aria-expanded', String(open));
    if (backdrop) backdrop.hidden = !open;
    if (changed && syncHash !== false && isMobile() && !open) {
      /* mobile keeps its hash on the current screen */
    }
  }

  [].forEach.call(document.querySelectorAll('[data-contacts]'), function (button) {
    button.addEventListener('click', function () {
      if (isMobile()) navigate('contacts');
      else setDrawer(!contactsDrawer.classList.contains('is-open'));
    });
  });
  if (contactsToggle) contactsToggle.addEventListener('click', function () {
    if (isMobile()) navigate('contacts');
    else setDrawer(!contactsDrawer.classList.contains('is-open'));
  });

  function focusDrawerTrigger() {
    if (isMobile()) { if (navToggle) navToggle.focus(); return; }
    if (contactsToggle) contactsToggle.focus();
  }
  if (drawerClose) drawerClose.addEventListener('click', function () { setDrawer(false); focusDrawerTrigger(); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); focusDrawerTrigger(); });

  var form = document.querySelector('[data-register-form]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = form.querySelector('input[type="email"]');
    var consent = form.querySelector('input[type="checkbox"]');
    var msg = form.querySelector('[data-form-msg]');
    if (!email.value || !consent.checked) return;
    msg.hidden = false;
    msg.textContent = 'Demo complete — no email was sent and no account was created. In the live product, a secure sign-in link would arrive from an official gblock.club address.';
    form.querySelector('button[type="submit"]').disabled = true;
  });

  if (navToggle && nav) navToggle.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    if (menuBackdrop) menuBackdrop.hidden = !open;
  });
  if (menuBackdrop) menuBackdrop.addEventListener('click', function () { closeNav({ focusToggle: true }); });

  document.addEventListener('click', function (event) {
    var todo = event.target.closest('[data-todo]');
    if (todo) {
      event.preventDefault();
      showToast(todo.getAttribute('data-todo') || 'This placeholder will be added before publication.');
      closeNav();
      return;
    }

    var link = event.target.closest('a[href^="#"]');
    if (link) {
      var raw = link.getAttribute('href').replace(/^#/, '');
      if (!raw) return;
      event.preventDefault();
      if (raw === 'main') {
        if (main) {
          main.setAttribute('tabindex', '-1');
          try { main.focus({ preventScroll: true }); } catch (e) { main.focus(); }
          main.scrollTop = 0;
        }
        return;
      }
      if (raw === 'top') { setDrawer(false, false); navigate('identity'); return; }
      if (raw === 'contacts') {
        if (isMobile()) navigate('contacts');
        else setDrawer(true);
        return;
      }
      setDrawer(false, false);
      if (brandLink && link === brandLink) { navigate('identity'); return; }
      var route = normalize(raw);
      if (route) navigate(route, { scrollTo: scrollTarget(raw) });
      return;
    }

    var routeButton = event.target.closest('button[data-route]');
    if (routeButton) { setDrawer(false, false); navigate(routeButton.getAttribute('data-route')); return; }

    if (nav && navToggle && !nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
  });

  window.addEventListener('popstate', syncFromHash);
  window.addEventListener('hashchange', syncFromHash);

  function onBreakpointChange() {
    setDrawer(false, false);
    closeNav();
    if (isMobile()) {
      if (!state.screen || MOBILE_ROUTES.indexOf(state.screen) === -1) showScreen('identity', { focus: false });
    } else if (!state.screen || state.screen === 'contacts' || ROUTES.indexOf(state.screen) === -1) {
      navigate('identity', { replace: true });
    }
  }
  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onBreakpointChange);
  else if (mobileQuery.addListener) mobileQuery.addListener(onBreakpointChange);

  /* ---------- Sign-in modal ---------- */
  var signinModal = document.getElementById('signin-modal');
  var signinBackdrop = document.getElementById('signin-backdrop');
  var signinOpen = document.getElementById('signin-open');
  var signinClose = document.getElementById('signin-close');
  var signinHome = document.getElementById('signin-home');
  var signinInline = document.getElementById('signin-inline');
  var lastFocusBeforeSignin = null;

  function signinFocusable() {
    if (!signinModal) return [];
    return [].filter.call(signinModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (el) {
      return !el.disabled && el.getClientRects().length > 0;
    });
  }

  function visibleFocusTarget(el) {
    return !!(el && el.focus && el.getClientRects && el.getClientRects().length > 0);
  }

  function setSignin(open) {
    if (!signinModal || !signinBackdrop) return;
    signinModal.hidden = !open;
    signinBackdrop.hidden = !open;
    if (signinOpen) signinOpen.setAttribute('aria-expanded', String(open));
    if (open) {
      lastFocusBeforeSignin = document.activeElement;
      closeNav();
      setDrawer(false, false);
      if (signinClose) signinClose.focus();
    } else {
      var restore = lastFocusBeforeSignin;
      if (!visibleFocusTarget(restore)) restore = isMobile() ? navToggle : (signinOpen || navSignin);
      if (visibleFocusTarget(restore)) restore.focus();
    }
  }

  if (signinOpen) signinOpen.addEventListener('click', function () { setSignin(true); });
  if (navSignin) navSignin.addEventListener('click', function (e) { e.preventDefault(); setSignin(true); });
  if (signinInline) signinInline.addEventListener('click', function () { setSignin(true); });
  if (signinClose) signinClose.addEventListener('click', function () { setSignin(false); });
  if (signinBackdrop) signinBackdrop.addEventListener('click', function () { setSignin(false); });
  if (signinHome) signinHome.addEventListener('click', function (e) {
    e.preventDefault();
    setSignin(false);
    navigate('identity');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Tab' && signinModal && !signinModal.hidden) {
      var items = signinFocusable();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      var current = document.activeElement;
      if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      } else if (items.indexOf(current) === -1) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
    if (event.key === 'Escape') {
      if (signinModal && !signinModal.hidden) { event.stopPropagation(); setSignin(false); return; }
      if (contactsDrawer && contactsDrawer.classList.contains('is-open')) focusDrawerTrigger();
      setDrawer(false);
      closeNav({ focusToggle: true });
    }
  }, true);

  /* ---------- Swipe navigation (compact screens only) ---------- */
  var touch = { x: 0, y: 0, t: 0, active: false };
  function isSwipeTarget(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('button, a, input, select, textarea, summary, details, .pmodule, .faq-item, .signin-modal, .footer');
  }
  if (main) {
    main.addEventListener('touchstart', function (event) {
      if (!isMobile() || event.touches.length !== 1 || isSwipeTarget(event.target)) {
        touch.active = false;
        return;
      }
      if (signinModal && !signinModal.hidden) { touch.active = false; return; }
      var t = event.touches[0];
      touch.x = t.clientX;
      touch.y = t.clientY;
      touch.t = Date.now();
      touch.active = true;
    }, { passive: true });

    main.addEventListener('touchend', function (event) {
      if (!touch.active) return;
      touch.active = false;
      var t = event.changedTouches[0];
      if (!t) return;
      var dx = t.clientX - touch.x;
      var dy = t.clientY - touch.y;
      var dt = Date.now() - touch.t;
      if (dt > 900 || Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx) * 0.8) return;
      var index = MOBILE_ROUTES.indexOf(state.screen);
      if (index < 0) index = 0;
      var next = dx < 0
        ? (index + 1) % MOBILE_ROUTES.length
        : (index - 1 + MOBILE_ROUTES.length) % MOBILE_ROUTES.length;
      navigate(MOBILE_ROUTES[next], { direction: dx < 0 ? 'next' : 'prev' });
    }, { passive: true });

    main.addEventListener('touchcancel', function () { touch.active = false; }, { passive: true });
  }

  function openFaq(hash) {
    var id = hash.replace(/^#/, '');
    var el = document.getElementById(id);
    if (el && el.classList && el.classList.contains('faq-item')) el.open = true;
  }
  openFaq(window.location.hash);
  window.addEventListener('hashchange', function () { openFaq(window.location.hash); });

  /* Trust axis selector */
  var axisChips = [].slice.call(document.querySelectorAll('[data-axis]'));
  var axisPanels = [].slice.call(document.querySelectorAll('[data-axis-panel]'));
  var axisSummary = document.getElementById('axis-summary');
  var axisText = {
    status: 'Resident answers market participation. It shows how you entered GBlock and what base rights you have.',
    trust: 'Vouched answers identity assurance. It shows how proven your identity is, independent of status or tier.',
    rep: 'Core answers reputation tier. It shows reward rate and reputation growth, independent of KYC or status.'
  };
  function setAxis(axis) {
    axisChips.forEach(function (btn) {
      var active = btn.getAttribute('data-axis') === axis;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    axisPanels.forEach(function (panel) {
      panel.classList.toggle('is-active', panel.getAttribute('data-axis-panel') === axis);
    });
    if (axisSummary && axisText[axis]) axisSummary.textContent = axisText[axis];
  }
  axisChips.forEach(function (btn) {
    btn.setAttribute('aria-pressed', String(btn.classList.contains('is-active')));
    btn.addEventListener('click', function () { setAxis(btn.getAttribute('data-axis')); });
  });

  /* Hero cube */
  var heroCube = document.getElementById('hero-cube');
  if (heroCube) mountHeroCube(heroCube);

  syncFromHash();
})();
