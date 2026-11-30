/* GBlock modular prototype - Demo 3 format behavior */
(function () {
  'use strict';

  var ROUTES = ['identity', 'participate', 'discover', 'trust', 'ecosystem', 'join'];
  var LABELS = { identity:'IDENTITY', participate:'PARTICIPATE', discover:'DISCOVER', trust:'TRUST', ecosystem:'ECOSYSTEM', join:'JOIN' };
  var ALIASES = { top:'identity', intro:'identity', overview:'identity', launcher:'identity', participation:'participate', opportunities:'discover', products:'discover', index:'identity', home:'identity' };
  var ANCHORS = { faq:'join', 'faq-what':'join', 'faq-market':'join', 'faq-different':'join', 'faq-access':'join', 'faq-path':'join', 'faq-cost':'join', 'faq-techhy':'join', 'faq-contact':'join', 'faq-buy-sell':'join', 'faq-private':'join', 'faq-exchange':'join', scoring:'discover', reputation:'trust', transparency:'trust' };

  var header = document.getElementById('site-header');
  var nav = document.getElementById('global-nav');
  var navToggle = document.getElementById('nav-toggle');
  var indicator = document.getElementById('screen-indicator');
  var announcer = document.getElementById('route-announcer');
  var brandLink = document.getElementById('brand-link');
  var mobileBack = document.getElementById('mobile-back');
  var mobileTitle = document.getElementById('mobile-header-title');
  var main = document.getElementById('main');
  var grid = document.getElementById('participate-grid');
  var contacts = document.getElementById('contacts');
  var contactsToggle = document.getElementById('contacts-toggle');
  var drawerClose = document.getElementById('drawer-close');
  var backdrop = document.getElementById('drawer-backdrop');
  var toast = document.getElementById('toast');
  var toastTimer;

  var mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches:false };
  var state = { screen:null, activeModule:null, transitionTimer:null };
  var initialRender = true;
  function isMobile(){ return mobileQuery.matches; }
  function normalize(value){
    var id = String(value||'').replace(/^#/, '').toLowerCase();
    if (ALIASES[id]) return ALIASES[id];
    if (ROUTES.indexOf(id) !== -1) return id;
    if (ANCHORS[id]) return ANCHORS[id];
    return null;
  }
  function closeNav(){ if(!nav||!navToggle) return; nav.classList.remove('is-open'); navToggle.setAttribute('aria-expanded','false'); navToggle.setAttribute('aria-label','Open menu'); }
  function showToast(message){ if(!toast) return; toast.textContent = message; toast.hidden = false; window.clearTimeout(toastTimer); toastTimer = window.setTimeout(function(){ toast.hidden = true; }, 3600); }

  function showScreen(route, options){
    var opts = options || {};
    var target = route || 'identity';
    ROUTES.concat(['launcher']).forEach(function(id){ var el=document.getElementById(id); if(el) el.classList.toggle('is-active', id===target); });
    if (target === 'launcher') {
      document.title = 'GBlock — Private B2B market space';
      if (indicator) indicator.textContent = 'MENU';
      if (mobileTitle) mobileTitle.textContent = 'GBlock';
    } else {
      var index = ROUTES.indexOf(target) + 1;
      var name = LABELS[target] || target.toUpperCase();
      document.title = name.charAt(0) + name.slice(1).toLowerCase() + ' — GBlock';
      if (indicator) indicator.textContent = String(index).padStart(2,'0') + ' / 06 · ' + name;
      if (mobileTitle) mobileTitle.textContent = name.charAt(0) + name.slice(1).toLowerCase();
    }
    if (header) header.classList.toggle('is-home', target === 'launcher');
    if (nav) [].forEach.call(nav.querySelectorAll('a[data-route]'), function(link){
      if (link.getAttribute('data-route') === target) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    });
    if (announcer) announcer.textContent = target === 'launcher' ? 'GBlock menu' : LABELS[target] + ' screen';
    state.screen = target;
    closeNav();
    if (main) main.scrollTop = 0;
    if (opts.focus !== false) {
      var targetEl = document.getElementById(target);
      if (targetEl) { targetEl.setAttribute('tabindex','-1'); try { targetEl.focus({preventScroll:true}); } catch(e){ targetEl.focus(); } }
    }
    if (opts.scrollTo) {
      window.requestAnimationFrame(function(){
        var el = document.getElementById(opts.scrollTo);
        if (el && main) { var rect = el.getBoundingClientRect(); var host = main.getBoundingClientRect(); main.scrollTop = Math.max(0, main.scrollTop + rect.top - host.top - 12); }
        if (el) { var details = el.tagName === 'DETAILS' ? el : el.closest('details'); if (details) details.open = true; }
      });
    }
  }
  function setHash(hash, replace){ var next='#'+hash; if(window.location.hash===next) return; if(replace && window.history.replaceState) window.history.replaceState({route:hash},'',next); else if(window.history.pushState) window.history.pushState({route:hash},'',next); else window.location.hash = hash; }
  function navigate(route, options){ var opts=options||{}; showScreen(route, opts); setHash(route, !!opts.replace); }
  function scrollTarget(raw){ return document.getElementById(raw) ? raw : null; }
  function syncFromHash(){
    var focus = !initialRender; initialRender = false;
    var raw = window.location.hash.replace(/^#/, '');
    if (raw === 'contacts') { if (isMobile()) { showScreen('launcher'); setDrawer(true); } else { navigate('identity', {replace:true}); } return; }
    var route = normalize(raw);
    if (!raw || raw === 'launcher' || ((raw==='home'||raw==='top') && isMobile())) { if(isMobile()) showScreen('launcher',{focus:focus}); else navigate('identity',{replace:true,focus:focus}); return; }
    if (!route) { showScreen(isMobile() ? 'launcher' : 'identity', {focus:focus}); return; }
    if (ALIASES[raw]) setHash(route, true);
    showScreen(route, {focus:focus, scrollTo: scrollTarget(raw)});
  }

  function clearModule(reason){
    if(!grid) return;
    state.activeModule = null;
    grid.setAttribute('data-active','');
    [].forEach.call(grid.querySelectorAll('.pmodule'), function(module){
      module.classList.remove('is-active');
      var toggle = module.querySelector('.pmodule__toggle');
      var detail = module.querySelector('.pmodule__detail');
      if (toggle) toggle.setAttribute('aria-expanded','false');
      if (detail) detail.hidden = true;
    });
    if (reason !== 'silent' && announcer) announcer.textContent = 'Participate composition reset';
  }
  function animateGrid(){ if(!grid) return; grid.classList.add('is-transitioning'); window.clearTimeout(state.transitionTimer); state.transitionTimer = window.setTimeout(function(){ grid.classList.remove('is-transitioning'); }, 300); }
  function setActiveModule(number){
    if(!grid) return;
    var n = Number(number);
    if (state.activeModule === n) { clearModule(); return; }
    animateGrid();
    state.activeModule = n;
    grid.setAttribute('data-active', String(n));
    [].forEach.call(grid.querySelectorAll('.pmodule'), function(module){
      var active = Number(module.getAttribute('data-module')) === n;
      module.classList.toggle('is-active', active);
      var toggle = module.querySelector('.pmodule__toggle');
      var detail = module.querySelector('.pmodule__detail');
      if (toggle) toggle.setAttribute('aria-expanded', String(active));
      if (detail) detail.hidden = !active;
    });
    if (announcer) { var title = grid.querySelector('.pmodule.is-active .pmodule__title'); announcer.textContent = title ? title.textContent + ' module expanded' : 'Module expanded'; }
  }

  if (grid) {
    [].forEach.call(grid.querySelectorAll('.pmodule__toggle'), function(button){
      button.addEventListener('click', function(){ var module = button.closest('.pmodule'); setActiveModule(module ? module.getAttribute('data-module') : null); });
    });
    [].forEach.call(grid.querySelectorAll('[data-collapse]'), function(button){
      button.addEventListener('click', function(event){ event.stopPropagation(); clearModule(); var toggle = grid.querySelector('.pmodule__toggle'); if (toggle && !isMobile()) toggle.focus(); });
    });
    grid.addEventListener('keydown', function(event){ if(event.key === 'Escape' && state.activeModule){ event.stopPropagation(); clearModule(); } });
  }

  function setDrawer(open, syncHash){
    if(!contacts) return;
    var changed = contacts.classList.contains('is-open') !== open;
    contacts.classList.toggle('is-open', open);
    if (contactsToggle) contactsToggle.setAttribute('aria-expanded', String(open));
    if (backdrop) backdrop.hidden = !open;
    if (changed && syncHash !== false && isMobile()) setHash(open ? 'contacts' : (!state.screen || state.screen === 'launcher' ? 'launcher' : state.screen));
  }
  [].forEach.call(document.querySelectorAll('[data-contacts]'), function(button){ button.addEventListener('click', function(){ setDrawer(!contacts.classList.contains('is-open')); }); });
  if (contactsToggle) contactsToggle.addEventListener('click', function(){ setDrawer(!contacts.classList.contains('is-open')); });
  function focusDrawerTrigger(){ var trigger = isMobile() ? document.querySelector('.launcher__links [data-contacts]') : contactsToggle; if(trigger) trigger.focus(); }
  if (drawerClose) drawerClose.addEventListener('click', function(){ setDrawer(false); focusDrawerTrigger(); });
  if (backdrop) backdrop.addEventListener('click', function(){ setDrawer(false); focusDrawerTrigger(); });

  var form = document.querySelector('[data-register-form]');
  if (form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var email = form.querySelector('input[type="email"]');
    var consent = form.querySelector('input[type="checkbox"]');
    var msg = form.querySelector('[data-form-msg]');
    if (!email.value || !consent.checked) return;
    msg.hidden = false;
    msg.textContent = 'Welcome! Check your email to complete setup. We sent a secure sign-in link from an official gblock.club address.';
    form.querySelector('button[type="submit"]').disabled = true;
  });

  if (navToggle && nav) navToggle.addEventListener('click', function(){ var open = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', open); navToggle.setAttribute('aria-expanded', String(open)); navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });

  document.addEventListener('click', function(event){
    var todo = event.target.closest('[data-todo]');
    if (todo) { event.preventDefault(); showToast(todo.getAttribute('data-todo') || 'This placeholder will be added before publication.'); closeNav(); return; }

    var link = event.target.closest('a[href^="#"]');
    if (link) {
      var raw = link.getAttribute('href').replace(/^#/, '');
      if (!raw) return;
      event.preventDefault();
      if (raw === 'main') { if(main){ main.setAttribute('tabindex','-1'); try{ main.focus({preventScroll:true}); } catch(e){ main.focus(); } main.scrollTop = 0; } return; }
      if (raw === 'top') { setDrawer(false,false); navigate(isMobile() ? 'launcher' : 'identity'); return; }
      if (raw === 'contacts') { setDrawer(true); return; }
      setDrawer(false,false);
      if (brandLink && link === brandLink) { navigate(isMobile() ? 'launcher' : 'identity'); return; }
      var route = normalize(raw);
      if (route) navigate(route, { scrollTo: scrollTarget(raw) });
      return;
    }

    var launcherButton = event.target.closest('[data-route]');
    if (launcherButton && launcherButton.tagName === 'BUTTON') { setDrawer(false,false); navigate(launcherButton.getAttribute('data-route')); return; }
    if (nav && navToggle && !nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
  });

  if (mobileBack) mobileBack.addEventListener('click', function(){ setDrawer(false,false); navigate('launcher'); });
  window.addEventListener('popstate', syncFromHash);
  window.addEventListener('hashchange', syncFromHash);

  function onBreakpointChange(){
    setDrawer(false,false); closeNav();
    if (isMobile()) { if (!state.screen || state.screen === 'identity') showScreen('launcher', {focus:false}); }
    else if (!state.screen || state.screen === 'launcher') navigate('identity', {replace:true});
  }
  if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onBreakpointChange);
  else if (mobileQuery.addListener) mobileQuery.addListener(onBreakpointChange);

  document.addEventListener('keydown', function(event){ if(event.key === 'Escape'){ if(contacts && contacts.classList.contains('is-open')) focusDrawerTrigger(); setDrawer(false); closeNav(); } });

  // Sign-in modal
  var signinModal = document.getElementById('signin-modal');
  var signinBackdrop = document.getElementById('signin-backdrop');
  var signinOpen = document.getElementById('signin-open');
  var signinClose = document.getElementById('signin-close');
  var signinHome = document.getElementById('signin-home');
  var signinInline = document.getElementById('signin-inline');
  var lastFocusBeforeSignin = null;
  function setSignin(open){
    if(!signinModal || !signinBackdrop) return;
    signinModal.hidden = !open;
    signinBackdrop.hidden = !open;
    if (signinOpen) signinOpen.setAttribute('aria-expanded', String(open));
    if (open) {
      lastFocusBeforeSignin = document.activeElement;
      closeNav();
      setDrawer(false,false);
      if (signinClose) signinClose.focus();
    } else if (lastFocusBeforeSignin && lastFocusBeforeSignin.focus) {
      lastFocusBeforeSignin.focus();
    }
  }
  if (signinOpen) signinOpen.addEventListener('click', function(){ setSignin(true); });
  if (signinInline) signinInline.addEventListener('click', function(){ setSignin(true); });
  if (signinClose) signinClose.addEventListener('click', function(){ setSignin(false); });
  if (signinBackdrop) signinBackdrop.addEventListener('click', function(){ setSignin(false); });
  function closeSigninAndNavigate(route){
    setSignin(false);
    navigate(route);
  }
  if (signinHome) signinHome.addEventListener('click', function(e){ e.preventDefault(); closeSigninAndNavigate('identity'); });
  document.addEventListener('keydown', function(event){
    if (event.key === 'Escape' && signinModal && !signinModal.hidden) { event.stopPropagation(); setSignin(false); }
  }, true);

  function openFaq(hash){ var id = hash.replace(/^#/, ''); var el = document.getElementById(id); if (el && el.classList && el.classList.contains('faq-item')) el.open = true; }
  openFaq(window.location.hash);
  window.addEventListener('hashchange', function(){ openFaq(window.location.hash); });

  syncFromHash();
})();
