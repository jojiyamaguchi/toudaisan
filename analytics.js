/* Google Analytics 4. No analytics storage or requests before opt-in. */
(function () {
  'use strict';
  const measurementId = 'G-98SHFJH3X5';
  const settingKey = 'toudaisan.analyticsConsent.v1';
  const production = ['www.toudaisan.com','toudaisan.com'].includes(location.hostname);
  const preview = !production;
  const nfc = location.pathname.startsWith('/nfc/');
  let consent = null, loaded = false, pageSent = false;
  try { consent = localStorage.getItem(settingKey); } catch (_) {}
  window['ga-disable-' + measurementId] = consent !== 'yes';
  const safeLocation = () => {
    const url = new URL(location.href);
    for (const key of [...url.searchParams.keys()]) {
      if (!['utm_source','utm_medium','utm_campaign','utm_content','utm_term','lang'].includes(key)) url.searchParams.delete(key);
    }
    url.hash = '';
    return url.href;
  };
  const safeReferrer = () => {
    try {
      const url = new URL(document.referrer);
      return url.origin === location.origin ? url.origin + url.pathname : url.origin + '/';
    } catch (_) { return ''; }
  };
  function start() {
    if (consent !== 'yes' || loaded || document.documentElement.hasAttribute('data-language-router')) return;
    loaded = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:safeLocation(), page_referrer:safeReferrer(),
      ...(preview ? {debug_mode:true} : {})
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
    if (!pageSent) {
      pageSent = true;
      window.gtag('event','page_view', {
        page_location:safeLocation(),page_referrer:safeReferrer(),page_title:document.title,
        ...(preview ? {debug_mode:true} : {})
      });
    }
  }
  function event(name, params) {
    if (consent !== 'yes' || !loaded) return;
    window.gtag('event',name,{...params, ...(preview ? {debug_mode:true} : {})});
  }
  function setConsent(v) {
    consent = v;
    try { localStorage.setItem(settingKey,v); } catch (_) {}
    window['ga-disable-' + measurementId] = v !== 'yes';
    if (v === 'yes') {
      if (loaded) { window.gtag('consent','update',{analytics_storage:'granted'}); }
      else start();
    } else {
      if (loaded) window.gtag('consent','update',{analytics_storage:'denied'});
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (!/^_ga(?:_|$)/.test(name)) continue;
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
        if (production) document.cookie = name + '=; Max-Age=0; Path=/; Domain=toudaisan.com; SameSite=Lax';
      }
    }
    hide();
  }
  let panel, trigger;
  function english() { return document.documentElement.lang.toLowerCase().startsWith('en'); }
  function copy() {
    const en = english();
    return en ? {
      settings:'Analytics settings',title:'Help us improve this website',
      description:'With your permission, we use Google Analytics to understand which pages and features people use. You can decline without affecting your visit.',
      yes:'Allow analytics',no:'Decline', privacy:'Google privacy information',
      preview:'Private preview: test analytics events are marked for debugging.'
    } : {
      settings:'アクセス解析設定',title:'サイト改善のためのアクセス解析',
      description:'ご同意いただいた場合のみ、Google Analyticsで閲覧ページや利用状況を計測します。拒否してもサイトはそのままご利用いただけます。',
      yes:'許可する',no:'許可しない',privacy:'Googleのプライバシー情報',
      preview:'非公開テスト版：計測イベントはデバッグ用として送信されます。'
    };
  }
  function translate() {
    if (!panel) return;
    const t = copy();
    trigger.textContent = t.settings;
    panel.querySelector('strong').textContent = t.title;
    panel.querySelector('p').textContent = t.description;
    panel.querySelector('a').textContent = t.privacy;
    panel.querySelector('[data-choice=yes]').textContent = t.yes;
    panel.querySelector('[data-choice=no]').textContent = t.no;
    panel.querySelector('small').textContent = preview ? t.preview : '';
  }
  function hide() { if (panel) panel.hidden = true; if (trigger) trigger.hidden = false; }
  function show() { if (panel) { translate(); panel.hidden = false; } if (trigger) trigger.hidden = true; }
  function init() {
    if (document.documentElement.hasAttribute('data-language-router')) return;
    if (consent === 'yes') start();
    if (nfc) return; // Do not interrupt the NFC animation; ask on the destination page.
    const css = document.createElement('style');
    css.textContent = [
      '#analytics-panel[hidden],#analytics-settings[hidden]{display:none!important}',
      '#analytics-panel{position:fixed;box-sizing:border-box;z-index:10010;bottom:max(12px,env(safe-area-inset-bottom));right:12px;left:auto;width:min(390px,calc(100% - 24px));padding:16px;background:#281b15;color:#f4efe6;border:1px solid #a98c63;border-radius:14px;box-shadow:0 8px 28px #0007;font:14px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}',
      '#analytics-panel strong{font-size:16px;color:#f6d27a}#analytics-panel p{margin:8px 0;font-size:14px}#analytics-panel small{display:block;font-size:12px;color:#cab8a7;margin:6px 0}#analytics-panel a{color:#f6d27a;font-size:12px!important}',
      '#analytics-panel .analytics-options{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}',
      '#analytics-panel button,#analytics-settings{font:inherit;cursor:pointer;border:1px solid #a98c63;background:#39291f;color:#f4efe6;border-radius:8px;padding:8px 12px;min-height:40px}',
      '#analytics-panel button[data-choice=yes]{background:#f6d27a;color:#20130e;border-color:#f6d27a}',
      '#analytics-panel button:focus-visible,#analytics-settings:focus-visible{outline:3px solid #f6d27a;outline-offset:3px}',
      '#analytics-settings{font-size:12px;opacity:.9}#analytics-settings.analytics-floating{position:fixed;left:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:9999;min-height:34px;padding:5px 10px}',
      '#analytics-settings.analytics-in-footer{align-self:center;background:transparent;border:none;color:#f6d27a}'
    ].join('\n');
    document.head.appendChild(css);
    panel = document.createElement('aside');
    panel.id = 'analytics-panel'; panel.setAttribute('aria-label','Analytics consent');
    panel.innerHTML = '<strong></strong><p></p><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer"></a><small></small><div class="analytics-options"><button type="button" data-choice="yes"></button><button type="button" data-choice="no"></button></div>';
    panel.querySelector('[data-choice=yes]').addEventListener('click',()=>setConsent('yes'));
    panel.querySelector('[data-choice=no]').addEventListener('click',()=>setConsent('no'));
    trigger = document.createElement('button'); trigger.type='button'; trigger.id='analytics-settings';
    trigger.addEventListener('click',show);
    document.body.appendChild(panel);
    const placeTrigger=()=>{const nav=document.querySelector('.site-footer__links');if(nav){trigger.className='analytics-in-footer';nav.appendChild(trigger);}else{trigger.className='analytics-floating';document.body.appendChild(trigger);}};
    placeTrigger(); window.addEventListener('load',placeTrigger,{once:true});
    translate();
    new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if (consent === 'yes' || consent === 'no') hide(); else show();
    document.addEventListener('click',function(e){
      const link=e.target.closest?.('a[href]');
      if (!link) return;
      let dest;
      try { dest = new URL(link.href,location.origin); } catch (_) { return; }
      if (dest.hostname === 'backlands-plaza-walk.glassydolphin2.chatgpt.site') event('backlands_open',{game_name:'backlands'});
      else if (dest.hostname === 'jojiyamaguchi.github.io' && dest.pathname.startsWith('/JSRobotBattle')) event('robot_battle_open',{game_name:'robot_battle'});
      else if (dest.origin === location.origin && /^\/plush(?:_en)?\//.test(dest.pathname)) event('plush_open',{content_path:dest.pathname});
    },true);
    if (preview) {
      window.toudaisanAnalyticsPreview = {measurementId, get consent(){return consent;}, get loaded(){return loaded;}, get pageSent(){return pageSent;}};
    }
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
