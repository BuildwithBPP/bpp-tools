/*!
 * r26-fx.js — buildwithbpp.com 2026 redesign experience layer
 * Self-mounting: attach as a hosted page script (footer) on the r26 redesign
 * pages only. Pairs with the registered `r26motion` script (scroll reveals +
 * count-up; Lenis smooth scroll was removed in r26motion 0.0.5, 2026-11-21)
 * and does NOT re-init any of that.
 *
 * What it adds:
 *  - Home hero: vanilla 2D-canvas "chaos to command center" dashboard in
 *    [data-hero-3d] — scattered business clutter (glyph chips + loose
 *    dashboard parts) drifts in disorder, then sweeps into a clean, glowing
 *    command-center dashboard with a live chart + pulse (~2.3s). NO WebGL on
 *    the home page. Reduced-motion renders the settled dashboard as one
 *    static frame; no-JS keeps the CSS stand-in. No dependencies.
 *  - Subhero 3D (Three.js, lazy ESM import, desktop only):
 *      about -> node-constellation sphere behind .r26-subhero
 *      packages/booking/referral -> sparse ambient constellation in subhero
 *  - H1 reveal: CSS word-by-word rise on the home and subhero H1s (no
 *    network dependency since 1.9.2).
 *  - White BPP monogram injected beside the nav/footer wordmarks
 *  - Interactive layer (all pages): FAQ accordion (first answer open; 1.9.8),
 *    mobile menu, magnetic buttons ([data-magnetic]), 3D card tilt + gold
 *    sheen, custom cursor, scroll parallax, nav scroll state, CTA glow,
 *    link underline draw-ins.
 *  - Safety net: repairs href="#" nav/CTA links on the home redesign page.
 *  - Faster path to the form (v1.9.0, 2026-10-20): /booking links land on the
 *    form (/booking#book); mobile header shows a compact Book a Call once you
 *    scroll past the hero; same-page #anchors land below the fixed nav;
 *    plain-text phone/email become tel:/mailto: links; FAQ questions are real
 *    buttons inside the H3; bigger tap areas on small links + slider dots;
 *    logo rows wrap into balanced rows.
 *
 * Guards: prefers-reduced-motion disables all motion (accordion + menu stay,
 * instant). Coarse pointers skip cursor/tilt/magnetic. Subhero WebGL is off
 * under 768px (1.9.0 off, 1.9.1 back on, 1.9.4 off again: Eli 10/20 after
 * testing on his phone). r26motion 0.0.4 also skips scroll fade-ins on phones.
 * Tablet (768-991px): the nav folds the wordmark to the monogram so a 5th
 * nav link fits on one row.
 * Nav dropdown (1.9.5): the /resources nav link gets a chevron + panel on
 * desktop (Interactive Tools / Guides & Templates / Premium, NAV_SUB) and
 * indented sub-links in the phone menu; the
 * phone menu scrolls when taller than the screen; /path#id links on the
 * same page land below the nav.
 * Calm pages (1.9.7, 2026-10-22): any element with data-r26-calm turns off the
 *   decorative motion layer for that page; used by the home v2 redesign.
 * Nav restructure (1.9.14, Eli 2026-12-19): the top bar is Packages ▾ · Blog ·
 *   About · Referral Program ($250+ pill) · Resources ▾. Packages ▾ holds
 *   pricing and every service (the old Services ▾ menu); Resources ▾ holds
 *   Case Studies, Free Tools, Free Guides & Templates and the AI Operator
 *   Pack, and no longer carries the referral item (it is top-level now).
 *   Phone menu: a parent's first sub-link that points where the parent
 *   points replaces the generic "All ..." row (no duplicate), and the
 *   referral link keeps its gold $250+ pill. '/services' stays in NAV_SUB so
 *   a page still on the old markup keeps a working Services menu.
 * Referral reward (1.9.13, Eli 2026-11-21): the dropdown item now reads
 *   "Refer an owner, get $250 or more" (site referral reward raised to $250).
 * Referral first (1.9.12, Eli 2026-10-25): the Resources dropdown opens with
 *   "Refer an owner, get $150 or more" in gold above a divider ({ hl: 1 });
 *   the "Partners" group label is gone. The phone menu shows it gold too.
 * Services page (1.9.11, Eli 2026-10-23): the Services nav link now goes to
 *   /services (the new all-services page); NAV_SUB keys it as '/services' and
 *   keeps '/#services' as an alias for any page still on the old anchor.
 * Logo marquee + referral (1.9.9-1.9.10, Eli 2026-10-23; 1.9.10 adds logo width/height so loading doesn't shift the row): every client-logo strip
 *   (.r26-svc-trust-logos, .r26-proof-logos, .r26-hm-logos-set) becomes one
 *   continuous left-to-right loop of the full client list (LOGOS below); the
 *   page's own logos are the no-JS fallback. Pauses on hover/focus; reduced
 *   motion gets one still, centered, wrapping row. The Resources dropdown
 *   gains a "Partners" group with the Referral Program.
 * Phones + FAQ (1.9.8, 2026-10-23 polish sweep): no word-by-word H1 reveal under
 *   768px (each word span made the heading line taller once it ran, which
 *   pushed the page down: layout shift 0.21 on /resources, 0.09 on home).
 *   FAQ lists open only the first answer; the rest stay in the page, collapsed.
 *   Slider dots get a 44px-tall tap area.
 * Nav (1.9.6, Eli 10/22 after a blind nav gauntlet vs ZenPilot): a Services
 * dropdown (NAV_SUB '/#services', AI first, "Starting out" group for LLC/EIN
 * and business plans) and Resources labels that say Free. Phone menu: items
 * with sub-links fold into tap-to-open rows (first sub-link = "All ..."), the
 * nav bar sits above the open menu so the close X shows (it was hidden under
 * the menu), and the in-menu brand tag is gone.
 * Mobile menu (1.9.3): links to other pages keep the menu up until the next
 * page paints (no fade back to the old page); same-page links close it.
 * Touch devices (1.9.2): 3D dots at 1.5x resolution, no antialias, 30fps, and
 * paused while the finger is scrolling; home canvas at 1.5x and 30fps when
 * idle; no backdrop blur on the scrolled header; no hero parallax. Home H1
 * uses the CSS word reveal (no wait on gsap + SplitText downloads).
 */
(function () {
  'use strict';
  if (window.__r26fx) return;
  window.__r26fx = 1;

  var d = document;
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia('(pointer: fine)').matches;
  /* LITE = touch devices (phones/tablets): same visuals, less GPU work per frame.
     Eli 10/20: keep the 3D dots + home animation on phones, but scrolling felt laggy. */
  var LITE = !FINE;
  var lastScroll = 0;
  if (LITE) window.addEventListener('scroll', function () { lastScroll = performance.now(); }, { passive: true });
  function scrolling(now) { return now - lastScroll < 140; }
  var PATH = location.pathname;
  var THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

  var NAVY = 0x044771, NAVY_D = 0x033359, GOLD = 0xF1BE5C, STEEL = 0x5987A5;

  /* ---------------------------------------------------------------- CSS */
  var css = [
    /* FAQ accordion */
    '.r26x-q{cursor:pointer;position:relative;padding-right:2.4rem;-webkit-user-select:none;user-select:none;outline-offset:4px}',
    '.r26x-qbtn{all:unset;display:block;width:100%;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.r26x-qbtn::after{content:"";position:absolute;left:0;right:0;top:-11px;bottom:-11px}', /* 44px tap area, no layout change */
    '.r26x-qbtn:focus-visible{outline:2px solid #F1BE5C;outline-offset:4px;border-radius:4px}',
    '.r26x-chev{position:absolute;right:.1rem;top:50%;width:1.2rem;height:1.2rem;margin-top:-.6rem;transition:transform .45s cubic-bezier(.16,1,.3,1)}',
    '.r26x-chev::before,.r26x-chev::after{content:"";position:absolute;left:50%;top:50%;background:#F1BE5C;border-radius:2px}',
    '.r26x-chev::before{width:14px;height:2px;transform:translate(-50%,-50%)}',
    '.r26x-chev::after{width:2px;height:14px;transform:translate(-50%,-50%)}',
    '.r26x-open .r26x-chev{transform:rotate(45deg)}',
    '.r26x-awrap{overflow:hidden;height:0;opacity:0;transition:height .5s cubic-bezier(.16,1,.3,1),opacity .4s ease}',
    '.r26x-open .r26x-awrap{opacity:1}',
    /* nav scroll state + underline draw */
    '.r26-nav{transition:box-shadow .35s ease,background-color .35s ease}',
    '.r26-nav.r26x-scrolled{background-color:rgba(3,51,89,.94)!important;box-shadow:0 12px 32px rgba(2,30,52,.45);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
    '.r26-nav-link{position:relative}',
    '.r26-nav-link::after{content:"";position:absolute;left:0;bottom:-5px;height:2px;width:100%;background:#F1BE5C;transform:scaleX(0);transform-origin:100% 50%;transition:transform .35s cubic-bezier(.16,1,.3,1)}',
    '.r26-nav-link:hover::after,.r26-nav-link.w--current::after{transform:scaleX(1);transform-origin:0 50%}',
    '.r26-footer-link{position:relative}',
    '.r26-footer-link::after{content:"";position:absolute;left:0;bottom:-3px;height:1px;width:100%;background:#F1BE5C;transform:scaleX(0);transform-origin:100% 50%;transition:transform .3s cubic-bezier(.16,1,.3,1)}',
    '.r26-footer-link:hover::after{transform:scaleX(1);transform-origin:0 50%}',
    /* mobile menu */
    '.r26x-burger{display:none;width:44px;height:44px;border:0;background:transparent;cursor:pointer;position:relative;z-index:1001;padding:0;margin-left:auto}',
    '.r26x-burger span{position:absolute;left:10px;right:10px;height:2px;border-radius:2px;background:#fff;transition:transform .4s cubic-bezier(.16,1,.3,1),opacity .3s,top .4s cubic-bezier(.16,1,.3,1)}',
    '.r26x-burger span:nth-child(1){top:16px}.r26x-burger span:nth-child(2){top:22px}.r26x-burger span:nth-child(3){top:28px}',
    '.r26x-burger.r26x-on span:nth-child(1){top:22px;transform:rotate(45deg);background:#F1BE5C}',
    '.r26x-burger.r26x-on span:nth-child(2){opacity:0}',
    '.r26x-burger.r26x-on span:nth-child(3){top:22px;transform:rotate(-45deg);background:#F1BE5C}',
    /* mobile: burger replaces the pill CTA (menu carries Book a Call); clip page-wide x-overflow */
    '@media (max-width:767px){.r26x-burger{display:block}.r26-nav-cta{display:none}html{overflow-x:clip}',
    /* mobile, past the hero: wordmark folds to the monogram and a compact Book a Call shows */
    'html.r26x-navcta .r26-nav-cta{display:inline-flex;align-items:center;min-height:40px;padding:0 16px!important;font-size:.85rem!important;margin-left:auto;white-space:nowrap;animation:r26xIn .3s ease}',
    'html.r26x-navcta .r26x-burger{margin-left:8px}',
    'html.r26x-navcta .r26x-brandtxt{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}',
    '@keyframes r26xIn{from{opacity:0}to{opacity:1}}',
    /* touch: drop the backdrop blur on the scrolled header (it is 94% opaque; re-blurring moving content every scroll frame costs GPU on phones) */
    '@media (hover:none) and (pointer:coarse){.r26-nav.r26x-scrolled{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background-color:rgba(3,51,89,.97)!important}}',
    /* tablet: 5 nav links + CTA on one row (aios-00, verified 768-1024) */
    '.r26-nav-link,.r26-nav-cta{white-space:nowrap}',
    '@media (min-width:768px) and (max-width:991px){.r26-nav-links{grid-column-gap:22px;column-gap:22px;gap:22px}.r26x-brandtxt{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}',
    /* 1.9.6: small laptops (992-1199px): 5 links + 2 chevrons need tighter gaps so the wordmark keeps its room */
    '@media (min-width:992px) and (max-width:1099px){.r26-nav-links{grid-column-gap:18px!important;column-gap:18px!important;gap:18px!important}.r26-nav-inner{padding-left:32px!important;padding-right:32px!important}}',
    '@media (min-width:1100px) and (max-width:1199px){.r26-nav-links{grid-column-gap:24px!important;column-gap:24px!important;gap:24px!important}.r26-nav-inner{padding-left:48px!important;padding-right:48px!important}}',
    '.r26x-menu{position:fixed;inset:0;z-index:1000;background:linear-gradient(160deg,#033359 0%,#044771 100%);display:flex;flex-direction:column;justify-content:flex-start;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:6rem 2.25rem 3rem;opacity:0;visibility:hidden;transition:opacity .4s ease,visibility 0s linear .4s}',
    '.r26x-menu.r26x-on{opacity:1;visibility:visible;transition:opacity .4s ease}',
    '.r26x-menu a{font-family:Montserrat,sans-serif;color:#fff;text-decoration:none;font-size:1.75rem;font-weight:700;padding:.65rem 0;letter-spacing:-.01em;transform:translateY(18px);opacity:0;transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .45s ease}',
    '.r26x-menu.r26x-on a{transform:none;opacity:1}',
    '.r26x-menu>:first-child{margin-top:auto}.r26x-menu>:last-child{margin-bottom:auto}', /* centered when it fits, scrolls when it doesn't */
    '.r26x-menu a.r26x-menu-sub{font-family:Poppins,sans-serif;font-size:1.02rem;font-weight:500;color:rgba(255,255,255,.8);padding:.42rem 0 .42rem 1.05rem;margin-left:.1rem;border-left:2px solid rgba(241,190,92,.55);letter-spacing:0}',
    '.r26x-menu a.r26x-menu-sub:last-of-type{margin-bottom:.3rem}',
    /* nav dropdown built from data-r26-sub (1.9.5) */
    '.r26x-dd{position:relative;display:inline-flex;align-items:center;gap:2px}',
    '.r26x-dd-btn{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;margin-right:-6px;padding:0;border:0;background:transparent;color:rgba(255,255,255,.82);cursor:pointer;border-radius:6px}',
    '.r26x-dd-btn:hover,.r26x-dd.r26x-open .r26x-dd-btn{color:#F1BE5C}',
    '.r26x-dd-btn:focus-visible{outline:2px solid #F1BE5C;outline-offset:2px}',
    '.r26x-dd-btn svg{width:12px;height:12px;transition:transform .25s ease}',
    '.r26x-dd.r26x-open .r26x-dd-btn svg{transform:rotate(180deg)}',
    '.r26x-dd-panel{position:absolute;top:calc(100% + 14px);left:50%;min-width:230px;padding:8px;margin:0;list-style:none;background:#033359;border:1px solid rgba(241,190,92,.25);border-radius:12px;box-shadow:0 18px 40px rgba(2,30,52,.45);opacity:0;visibility:hidden;transform:translate(-50%,-6px);transition:opacity .18s ease,transform .18s ease,visibility 0s linear .18s;z-index:120}',
    '.r26x-dd-panel::before{content:"";position:absolute;left:0;right:0;top:-16px;height:16px}', /* hover bridge across the gap */
    '.r26x-dd.r26x-open .r26x-dd-panel{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .18s ease,transform .18s ease}',
    '.r26x-dd-panel li{margin:0;padding:0}',
    '.r26x-dd-panel a{display:block;padding:10px 14px;border-radius:8px;color:#fff;font-family:Poppins,sans-serif;font-size:.92rem;font-weight:500;text-decoration:none;white-space:nowrap}',
    '.r26x-dd-panel a:hover,.r26x-dd-panel a:focus-visible{background:rgba(241,190,92,.14);color:#F1BE5C;outline:none}',
    '.r26x-menu .r26x-menu-cta{display:inline-block;margin-top:1.5rem;background:#F1BE5C;color:#033359;border-radius:999px;padding:.9rem 1.9rem;font-size:1.05rem;text-align:center}',
    '.r26x-menu .r26x-menu-tag{color:#5987A5;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;margin-bottom:1.25rem;font-family:Montserrat,sans-serif;font-weight:600}',
    /* 1.9.12: highlighted first item (referral): gold, divider under it */
    '.r26x-dd-panel li.r26x-dd-hl{margin:0 0 6px;padding:0 0 6px;border-bottom:1px solid rgba(255,255,255,.16)}',
    '.r26x-dd-panel li.r26x-dd-hl a{color:#F1BE5C}',
    '.r26x-menu a.r26x-menu-sub.r26x-menu-hl{color:#F1BE5C}',
    /* 1.9.14: referral link in the phone menu: gold, with its $250+ pill */
    '.r26x-menu a.r26x-menu-ref{color:#F1BE5C;display:inline-flex;flex-wrap:wrap;align-items:center;column-gap:.6rem;row-gap:.2rem;align-self:flex-start}',
    '.r26x-menu .r26x-mpill{background:#F1BE5C;color:#033359;font-family:Montserrat,sans-serif;font-size:.8rem;font-weight:800;line-height:1;padding:.34rem .58rem;border-radius:999px;letter-spacing:.02em}',
    /* 1.9.6: group label inside a dropdown ("Starting out") */
    '.r26x-dd-panel .r26x-dd-grp{margin:6px 6px 0;padding:10px 8px 4px;border-top:1px solid rgba(255,255,255,.16);font-family:Poppins,sans-serif;font-size:.7rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.62);list-style:none}',
    /* 1.9.6: the nav bar stays above the open phone menu, so the close X and wordmark show */
    'html.r26x-mopen .r26-nav{z-index:1002!important}',
    /* 1.9.6: phone menu rows that fold their sub-links */
    '.r26x-menu .r26x-menu-row{display:inline-flex;align-items:center;gap:.5rem;align-self:flex-start;background:transparent;border:0;margin:0;cursor:pointer;text-align:left;font-family:Montserrat,sans-serif;color:#fff;font-size:1.75rem;font-weight:700;padding:.65rem 0;letter-spacing:-.01em;transform:translateY(18px);opacity:0;transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .45s ease}',
    '.r26x-menu.r26x-on .r26x-menu-row{transform:none;opacity:1}',
    '.r26x-menu .r26x-menu-row::after{content:"";width:.42em;height:.42em;border-right:2.5px solid #F1BE5C;border-bottom:2.5px solid #F1BE5C;transform:translateY(-.18em) rotate(45deg);transition:transform .25s ease}',
    '.r26x-menu .r26x-menu-row[aria-expanded="true"]::after{transform:translateY(.08em) rotate(225deg)}',
    '.r26x-menu .r26x-menu-row:focus-visible{outline:2px solid #F1BE5C;outline-offset:4px;border-radius:6px}',
    '.r26x-menu .r26x-menu-subs{display:flex;flex-direction:column;padding:0 0 .4rem}',
    '.r26x-menu .r26x-menu-subs[hidden]{display:none!important}',
    '.r26x-menu .r26x-menu-grp{font-family:Poppins,sans-serif;font-size:.72rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.62);padding:.75rem 0 .25rem 1.15rem}',
    'body.r26x-lock{overflow:hidden}',
    /* card tilt + sheen */
    '.r26x-tilt{will-change:transform}',
    '.r26x-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s ease;background:radial-gradient(240px circle at var(--r26x-x,50%) var(--r26x-y,50%),rgba(241,190,92,.16),transparent 65%)}',
    '.r26x-tilt:hover .r26x-sheen{opacity:1}',
    /* custom cursor */
    '.r26x-dot,.r26x-ring{position:fixed;top:0;left:0;border-radius:50%;pointer-events:none;z-index:2147483000;opacity:0}',
    '.r26x-dot{width:6px;height:6px;background:#F1BE5C}',
    '.r26x-ring{width:34px;height:34px;border:1.5px solid rgba(241,190,92,.65);transition:width .25s ease,height .25s ease,border-color .25s ease,background-color .25s ease}',
    '.r26x-ring.r26x-hov{width:52px;height:52px;border-color:#F1BE5C;background:rgba(241,190,92,.08)}',
    'html.r26x-cur,html.r26x-cur *{cursor:none!important}',
    /* brand mark (white BPP monogram) in nav, footer, mobile menu */
    '.r26x-brandmark{height:30px;width:auto;display:block}',
    '.r26x-brandmark-f{height:36px;width:auto;display:block}',
    '.r26x-brandmark-m{height:24px;width:auto;display:inline-block;vertical-align:middle;margin-right:10px}',
    '.r26-nav-brand{display:flex;align-items:center;grid-column-gap:10px;gap:10px}',
    '.r26-footer-brand{display:flex;align-items:center;grid-column-gap:12px;gap:12px}',
    /* split-text reveal */
    '.r26x-w{display:inline-block;overflow:hidden;vertical-align:bottom}',
    '.r26x-wi{display:inline-block;transform:translateY(114%);transition:transform .95s cubic-bezier(.16,1,.3,1)}',
    '.r26x-go .r26x-wi{transform:none}',
    /* testimonial slider */
    '.r26x-slider-vp{overflow:hidden}',
    '.r26x-slider-track{display:flex;flex-direction:row;grid-row-gap:0;gap:0;transition:transform .65s cubic-bezier(.16,1,.3,1)}',
    '[data-r26-slider] .r26-slide{flex:0 0 100%;min-width:100%;box-sizing:border-box}',
    '.r26x-slider-nav{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:32px}',
    '.r26x-slider-btn{width:46px;height:46px;border-radius:50%;border:1.5px solid #5987A5;background:transparent;color:#044771;font-size:1.1rem;cursor:pointer;transition:border-color .25s ease,background-color .25s ease,color .25s ease}',
    '.r26x-slider-btn:hover{border-color:#F1BE5C;background:#F1BE5C;color:#033359}',
    '.r26x-slider-btn:focus-visible{outline:2px solid #F1BE5C;outline-offset:3px}',
    '.r26x-slider-dots{display:flex;gap:16px}',
    '.r26x-slider-dot{position:relative;width:9px;height:9px;border-radius:50%;border:0;padding:0;background:#C9D6E0;cursor:pointer;transition:background-color .25s ease,transform .25s ease}',
    '.r26x-slider-dot::after{content:"";position:absolute;inset:-18px -8px;border-radius:50%}', /* 1.9.8: 45px tall, no overlap with the next dot */
    '.r26x-slider-dot.r26x-on{background:#F1BE5C;transform:scale(1.25)}',
    /* youtube facade */
    '.r26x-video{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background-size:cover;background-position:center;cursor:pointer;box-shadow:0 18px 48px rgba(2,30,52,.28)}',
    '.r26x-video::after{content:"";position:absolute;inset:0;background:rgba(3,51,89,.28);transition:background .3s ease}',
    '.r26x-video:hover::after{background:rgba(3,51,89,.12)}',
    '.r26x-video-play{position:absolute;left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:#F1BE5C;z-index:2;display:flex;align-items:center;justify-content:center;transition:transform .3s cubic-bezier(.34,1.56,.64,1);box-shadow:0 10px 30px rgba(2,30,52,.35)}',
    '.r26x-video:hover .r26x-video-play{transform:scale(1.08)}',
    '.r26x-video-play span{display:block;width:0;height:0;border-left:22px solid #033359;border-top:13px solid transparent;border-bottom:13px solid transparent;margin-left:6px}',
    '.r26x-video-frame{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}',
    '.r26x-video-on{cursor:default}.r26x-video-on::after{display:none}',
    /* portrait self-hosted video: vertical phone frame on mobile, wide navy brand stage on desktop */
    '.r26x-vp{max-width:380px;margin-left:auto;margin-right:auto}',
    '@media (min-width:768px){.r26x-vp{max-width:980px;aspect-ratio:16/9!important;background:radial-gradient(46% 66% at 50% 52%,rgba(241,190,92,.14),rgba(241,190,92,0) 70%),radial-gradient(130% 130% at 50% 0%,#0a3c66 0%,#033359 58%,#02223a 100%)}.r26x-vp .r26x-video-frame{object-fit:contain}}',
    /* team linkedin button hover */
    '.r26-team-li{transition:border-color .25s ease,background-color .25s ease,color .25s ease}',
    '.r26-team-li:hover{border-color:#F1BE5C!important;background-color:#F1BE5C;color:#033359!important}',
    /* CTA ambient glow */
    '.r26-cta{position:relative;overflow:hidden}',
    '.r26x-glow{position:absolute;width:55%;padding-bottom:55%;border-radius:50%;top:-25%;left:-12%;pointer-events:none;background:radial-gradient(circle,rgba(241,190,92,.13),transparent 65%);animation:r26xDrift 16s ease-in-out infinite alternate}',
    '@keyframes r26xDrift{from{transform:translate(0,0) scale(1)}to{transform:translate(70%,35%) scale(1.3)}}',
    /* 3D mounts */
    '.r26x-c3d{position:absolute;inset:0;z-index:1}',
    '.r26x-3d-live .r26-block,.r26x-3d-live .r26-node{display:none}',
    '.r26-subhero{position:relative;overflow:hidden}',
    '.r26-subhero-inner{position:relative;z-index:1}',
    '.r26x-sub3d{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:0;transition:opacity 1.4s ease}',
    '.r26x-sub3d.r26x-in{opacity:1}',
    /* small text links: taller tap area without moving anything */
    '.r26-price-more{position:relative}',
    '.r26-price-more::after{content:"";position:absolute;left:0;right:0;top:-12px;bottom:-12px}',
    '.r26-price-more.r26-more-inline{padding:12px 0}.r26-price-more.r26-more-inline::after{display:none}',
    /* auto-linked phone/email */
    'a.r26x-autolink{color:inherit;text-decoration:underline;text-decoration-color:rgba(241,190,92,.6);text-underline-offset:3px}',
    'a.r26x-autolink:hover{text-decoration-color:#F1BE5C}',
    /* logo rows: 3 across on small phones */
    '@media (max-width:479px){.r26-logos-row{grid-column-gap:24px;column-gap:24px}}',
    /* logo marquee (1.9.9) */
    '.r26x-mq-host{display:block!important;width:100%;overflow:hidden;min-width:0;max-width:none!important}',
    '.r26x-mq{overflow:hidden;width:100%;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 7%,#000 93%,transparent 100%)}',
    '.r26x-mq-track{display:flex;width:max-content;animation:r26x-mq 50s linear infinite;will-change:transform}',
    '.r26x-mq-set{display:flex;align-items:center;flex:none}',
    '.r26x-mq-set>img{flex:none;max-width:none;margin:0 56px 0 0}',
    '.r26x-mq:hover .r26x-mq-track,.r26x-mq:focus-within .r26x-mq-track{animation-play-state:paused}',
    '@keyframes r26x-mq{from{transform:translate3d(-50%,0,0)}to{transform:translate3d(0,0,0)}}',
    '@media (max-width:767px){.r26x-mq-set>img{margin-right:36px}.r26x-mq-track{animation-duration:38s}}',
    '@media (prefers-reduced-motion:reduce){.r26x-mq-track{animation:none;width:auto}.r26x-mq-set{flex:1 1 auto;flex-wrap:wrap;justify-content:center;row-gap:20px}.r26x-mq-set>img{margin:0 18px}.r26x-mq-set[aria-hidden]{display:none}.r26x-mq{-webkit-mask-image:none;mask-image:none}}',
    /* reduced motion: kill our transitions/animations */
    '@media (prefers-reduced-motion:reduce){html.r26x-navcta .r26-nav-cta{animation:none}.r26x-dd-panel,.r26x-dd-btn svg{transition:none!important}.r26x-awrap,.r26x-chev,.r26x-wi,.r26x-menu,.r26x-menu a,.r26x-menu .r26x-menu-row,.r26x-menu .r26x-menu-row::after,.r26-nav-link::after,.r26-footer-link::after{transition:none!important}.r26x-glow{animation:none!important}.r26x-wi{transform:none!important}}'
  ].join('');

  var style = d.createElement('style');
  style.id = 'r26x-css';
  style.textContent = css;
  d.head.appendChild(style);

  /* ----------------------------------------------- link repair (home) */
  function repairLinks() {
    var map = [
      [/^home$/, '/'],
      [/packages/, '/packages'],
      [/^about$/, '/about'],
      [/referral/, '/referral']
    ];
    /* go-live: rewrite any hard -redesign link to its final clean URL */
    var slug = { 'home-redesign': '/', 'packages-redesign': '/packages', 'about-redesign': '/about', 'booking-redesign': '/booking', 'referral-redesign': '/referral' };
    d.querySelectorAll('a[href*="-redesign"]').forEach(function (a) {
      var h = a.getAttribute('href') || '';
      for (var key in slug) { if (h.indexOf(key) !== -1) { a.setAttribute('href', slug[key]); break; } }
    });
    /* placeholder # links -> destination inferred from link text */
    d.querySelectorAll('a[href="#"]').forEach(function (a) {
      var t = (a.textContent || '').trim().toLowerCase();
      for (var i = 0; i < map.length; i++) {
        if (map[i][0].test(t)) { a.setAttribute('href', map[i][1]); return; }
      }
      if (/book|call|start with|contact/.test(t)) a.setAttribute('href', '/booking');
    });
    /* booking links land on the form, not the top of /booking */
    d.querySelectorAll('a[href]').forEach(function (a) {
      if (/^(https?:\/\/(www\.)?buildwithbpp\.com)?\/booking\/?$/.test(a.getAttribute('href'))) a.setAttribute('href', '/booking#book');
    });
  }

  /* -------------------------------------------------- imgraw -> img fix
     whtml_builder publishes raw <img> tags as non-rendering <imgraw>
     elements with the src moved to data-raw-src. Convert them back. */
  function fixRawImages() {
    d.querySelectorAll('imgraw[data-raw-src]').forEach(function (raw) {
      var img = d.createElement('img');
      img.src = raw.getAttribute('data-raw-src');
      var cls = (raw.getAttribute('class') || '').split(/\s+/);
      cls = cls.filter(function (c, i) { return c && cls.indexOf(c) === i; });
      if (cls.length) img.className = cls.join(' ');
      if (raw.getAttribute('alt') !== null) img.alt = raw.getAttribute('alt');
      if (raw.getAttribute('loading')) img.loading = raw.getAttribute('loading');
      raw.parentNode.replaceChild(img, raw);
    });
  }

  /* --------------------------------------------------- testimonial slider
     Progressive enhancement over a vertical stack of .r26-slide cards inside
     [data-r26-slider]: turns it into a one-per-view slider with arrows,
     dots, autoplay (pause on hover/hidden), swipe. Reduced motion: no
     autoplay, instant jumps. */
  function slider() {
    d.querySelectorAll('[data-r26-slider]').forEach(function (root) {
      var slides = root.querySelectorAll('.r26-slide');
      if (slides.length < 2) return;
      var track = slides[0].parentNode;
      var vp = d.createElement('div');
      vp.className = 'r26x-slider-vp';
      track.parentNode.insertBefore(vp, track);
      vp.appendChild(track);
      track.classList.add('r26x-slider-track');
      if (REDUCED) track.style.transition = 'none';

      var nav = d.createElement('div');
      nav.className = 'r26x-slider-nav';
      var prev = d.createElement('button');
      prev.className = 'r26x-slider-btn';
      prev.setAttribute('aria-label', 'Previous testimonial');
      prev.innerHTML = '&#8592;';
      var dots = d.createElement('div');
      dots.className = 'r26x-slider-dots';
      var next = d.createElement('button');
      next.className = 'r26x-slider-btn';
      next.setAttribute('aria-label', 'Next testimonial');
      next.innerHTML = '&#8594;';
      nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
      vp.parentNode.insertBefore(nav, vp.nextSibling);

      var dotEls = [];
      slides.forEach(function (_, i) {
        var b = d.createElement('button');
        b.className = 'r26x-slider-dot';
        b.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        b.addEventListener('click', function () { go(i, true); });
        dots.appendChild(b);
        dotEls.push(b);
      });

      var idx = 0, timer = null;
      function go(i, manual) {
        idx = (i + slides.length) % slides.length;
        track.style.transform = 'translateX(-' + idx * 100 + '%)';
        dotEls.forEach(function (b, j) { b.classList.toggle('r26x-on', j === idx); });
        if (manual) restart();
      }
      prev.addEventListener('click', function () { go(idx - 1, true); });
      next.addEventListener('click', function () { go(idx + 1, true); });
      function restart() {
        if (timer) clearInterval(timer);
        if (REDUCED) return;
        timer = setInterval(function () {
          if (!d.hidden) go(idx + 1);
        }, 6500);
      }
      root.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
      root.addEventListener('mouseleave', restart);
      /* swipe */
      var sx = null;
      vp.addEventListener('pointerdown', function (e) { sx = e.clientX; }, { passive: true });
      vp.addEventListener('pointerup', function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx; sx = null;
        if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1), true);
      }, { passive: true });
      go(0);
      restart();
    });
  }

  /* ------------------------------------------------ Video facade
     [data-r26-video="<id>"] becomes a poster + gold play button; the real
     player only loads on click (Core Web Vitals friendly).
     - YouTube id (e.g. "lV4mCGTW2nk") -> lazy youtube-nocookie iframe.
     - Self-hosted file URL (.mp4/.webm/... or absolute path) -> inline
       <video> player; the box adapts to the file's real aspect ratio. */
  function videoFacade() {
    d.querySelectorAll('[data-r26-video]').forEach(function (el) {
      var id = el.getAttribute('data-r26-video');
      if (!id) return;
      var selfHosted = /^(https?:)?\/\//.test(id) || id.charAt(0) === '/' || /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(id);
      el.classList.add('r26x-video');
      var vid = null;
      if (selfHosted) {
        vid = d.createElement('video');
        vid.className = 'r26x-video-frame';
        vid.src = id + (id.indexOf('#') > -1 ? '' : '#t=0.1');
        vid.preload = 'metadata';
        vid.setAttribute('playsinline', '');
        vid.setAttribute('webkit-playsinline', '');
        vid.title = el.getAttribute('aria-label') || 'Video';
        vid.addEventListener('loadedmetadata', function () {
          if (!vid.videoWidth || !vid.videoHeight) return;
          el.style.aspectRatio = vid.videoWidth + ' / ' + vid.videoHeight;
          /* portrait video -> phone frame on mobile, wide navy brand stage on desktop (handled in CSS via .r26x-vp;
             the inline aspect-ratio above is the mobile frame; the desktop media query overrides it to 16/9) */
          if (vid.videoHeight > vid.videoWidth) el.classList.add('r26x-vp');
        });
        el.appendChild(vid);
      } else {
        el.style.backgroundImage = 'url(https://img.youtube.com/vi/' + id + '/maxresdefault.jpg)';
      }
      var btn = d.createElement('div');
      btn.className = 'r26x-video-play';
      btn.innerHTML = '<span></span>';
      el.appendChild(btn);
      function play() {
        if (el.classList.contains('r26x-video-on')) return;
        if (selfHosted) {
          btn.style.display = 'none';
          vid.controls = true;
          el.classList.add('r26x-video-on');
          var p = vid.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          var f = d.createElement('iframe');
          f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
          f.allow = 'autoplay; encrypted-media; picture-in-picture';
          f.allowFullscreen = true;
          f.title = el.getAttribute('aria-label') || 'Video';
          f.className = 'r26x-video-frame';
          el.innerHTML = '';
          el.appendChild(f);
          el.classList.add('r26x-video-on');
        }
      }
      el.addEventListener('click', play);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
      });
    });
  }

  /* ------------------------------------------------- brand logo inject */
  var BRAND_MARK = 'https://cdn.prod.website-files.com/699f9483b49696115c2aff2c/6a2ad43e91db0ec6e12dc177_bpp-mark-white-2.png';
  function brandLogo() {
    [['.r26-nav-brand', 'r26x-brandmark'], ['.r26-footer-brand', 'r26x-brandmark-f']].forEach(function (pair) {
      d.querySelectorAll(pair[0]).forEach(function (el) {
        var img = d.createElement('img');
        img.src = BRAND_MARK;
        img.alt = '';
        img.className = pair[1];
        if (pair[0] === '.r26-nav-brand' && !el.querySelector('.r26x-brandtxt')) {
          var txt = d.createElement('span');
          txt.className = 'r26x-brandtxt';
          while (el.firstChild) txt.appendChild(el.firstChild);
          el.appendChild(txt);
        }
        el.insertBefore(img, el.firstChild);
      });
    });
  }

  /* ------------------------------------------------------ FAQ accordion */
  function accordion() {
    var lists = d.querySelectorAll('.r26-faq-list');
    lists.forEach(function (list) {
      var items = Array.prototype.filter.call(list.children, function (el) {
        return /(^|\s)r26-faq-item/.test(el.className);
      });
      items.forEach(function (item, idx) {
        var q = item.querySelector('.r26-faq-q2');
        var a = item.querySelector('p');
        if (!q || !a) return;
        var wrap = d.createElement('div');
        wrap.className = 'r26x-awrap';
        wrap.id = 'r26x-a-' + Math.random().toString(36).slice(2, 8);
        a.parentNode.insertBefore(wrap, a);
        wrap.appendChild(a);
        var chev = d.createElement('span');
        chev.className = 'r26x-chev';
        chev.setAttribute('aria-hidden', 'true');
        q.classList.add('r26x-q');
        /* keep the heading a heading; the control is a button inside it */
        var btn = d.createElement('button');
        btn.type = 'button';
        btn.className = 'r26x-qbtn';
        while (q.firstChild) btn.appendChild(q.firstChild);
        q.appendChild(btn);
        q.appendChild(chev);
        btn.setAttribute('aria-controls', wrap.id);

        function setOpen(open, instant) {
          item.classList.toggle('r26x-open', open);
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          if (REDUCED || instant) {
            wrap.style.transition = 'none';
            wrap.style.height = open ? 'auto' : '0px';
            wrap.style.opacity = open ? '1' : '0';
            requestAnimationFrame(function () { wrap.style.transition = ''; });
            return;
          }
          if (open) {
            wrap.style.height = a.scrollHeight + 'px';
            wrap.addEventListener('transitionend', function te(e) {
              if (e.propertyName !== 'height') return;
              if (item.classList.contains('r26x-open')) wrap.style.height = 'auto';
              wrap.removeEventListener('transitionend', te);
            });
          } else {
            wrap.style.height = a.scrollHeight + 'px';
            void wrap.offsetHeight; /* reflow so the 0 transition runs from px */
            wrap.style.height = '0px';
          }
        }
        function toggle() { setOpen(!item.classList.contains('r26x-open')); }
        q.addEventListener('click', toggle);
        setOpen(idx === 0, true); /* 1.9.8: first answer open, the rest collapsed (still in the page) */
      });
    });
  }

  /* ------------------------------------------------------- mobile menu */
  /* Sub-links per nav item. Webflow can't store double quotes in an attribute,
     so the Resources submenu lives here, keyed by the link's path (identical
     on every page). A data-r26-sub JSON attribute still overrides if one ever
     becomes possible. Section ids (#tools/#guides/#premium) live on /resources. */
  /* 1.9.6: keys may carry a hash ('/#services' = the Services nav link, which
     lands on the home "What we build" section). { g: '...' } is a group label. */
  /* 1.9.11: the Services link moved to /services; '/#services' stays as an alias. */
  var SVC_SUB = [
    { t: 'AI Automation', h: '/ai-automation' },
    { t: 'HubSpot CRM Setup', h: '/hubspot-crm-setup' },
    { t: 'Process Mapping & SOPs', h: '/process-mapping-sops' },
    { t: 'QuickBooks Setup & Cleanup', h: '/quickbooks-setup-cleanup' },
    { t: 'Website Design', h: '/website-design' },
    { g: 'Starting out' },
    { t: 'LLC Formation & EIN', h: '/llc-formation-ein' },
    { t: 'Business Plan Writing', h: '/business-plan-writer-tampa' }
  ];
  /* 1.9.14: Packages ▾ = pricing + every service (the old Services menu). */
  var PKG_SUB = [
    { t: 'Packages & pricing', h: '/packages' },
    { t: 'All services', h: '/services' },
    { g: 'Services' }
  ].concat(SVC_SUB);
  /* 1.9.14: the new top bar is marked by a top-level referral link. Pages
     still on the old markup (Services / Pricing / Case Studies) keep the
     1.9.13 menus exactly, so pages can move over one at a time. */
  var NAV2 = !!d.querySelector('.r26-nav-links a.r26-nav-link[href*="/referral"]');
  var NAV_SUB = NAV2 ? {
    '/packages': PKG_SUB,
    '/services': SVC_SUB,
    '/#services': SVC_SUB,
    '/resources': [
      { t: 'Case Studies', h: '/case-studies' },
      { t: 'Free Tools', h: '/resources#tools' },
      { t: 'Free Guides & Templates', h: '/resources#guides' },
      { t: 'AI Operator Pack (coming soon)', h: '/resources#premium' }
    ]
  } : {
    '/services': SVC_SUB,
    '/#services': SVC_SUB,
    '/resources': [
      { t: 'Refer an owner, get $250 or more', h: '/referral', hl: 1 },
      { t: 'Free Tools', h: '/resources#tools' },
      { t: 'Free Guides & Templates', h: '/resources#guides' },
      { t: 'AI Operator Pack (coming soon)', h: '/resources#premium' }
    ]
  };
  function subItems(a) {
    var raw = a.getAttribute('data-r26-sub');
    if (raw) {
      try { var v = JSON.parse(raw); if (Array.isArray(v)) return v.filter(function (it) { return it && (it.g || (it.t && it.h)); }); } catch (e) {}
    }
    var u; try { u = new URL(a.href, location.href); } catch (e) { return []; }
    var path = u.pathname.replace(/\/$/, '') || '/';
    return NAV_SUB[path + u.hash] || NAV_SUB[path] || [];
  }

  /* ------------------------------------------- nav dropdown (1.9.5)
     The parent link still navigates; a chevron button beside it toggles the
     panel (disclosure pattern: aria-expanded/aria-controls). Fine pointers
     also open on hover; focus inside keeps it open; Escape or a click
     outside closes it. Phones get the sub-links in the mobile menu instead. */
  function closeDropdowns() {
    d.querySelectorAll('.r26x-dd.r26x-open').forEach(function (w) {
      w.classList.remove('r26x-open');
      var b = w.querySelector('.r26x-dd-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function navSub() {
    d.querySelectorAll('.r26-nav-links a.r26-nav-link').forEach(function (a, n) {
      var items = subItems(a);
      if (!items.length || (a.parentNode && a.parentNode.classList.contains('r26x-dd'))) return;
      var wrap = d.createElement('span');
      wrap.className = 'r26x-dd';
      a.parentNode.insertBefore(wrap, a);
      wrap.appendChild(a);
      var id = 'r26x-dd-' + n;
      var btn = d.createElement('button');
      btn.type = 'button';
      btn.className = 'r26x-dd-btn';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', id);
      btn.setAttribute('aria-label', 'Show ' + (a.textContent || '').trim() + ' links');
      btn.innerHTML = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var panel = d.createElement('ul');
      panel.className = 'r26x-dd-panel';
      panel.id = id;
      items.forEach(function (it) {
        var li = d.createElement('li');
        if (it.g) { li.className = 'r26x-dd-grp'; li.textContent = it.g; panel.appendChild(li); return; }
        if (it.hl) li.className = 'r26x-dd-hl';
        var s = d.createElement('a');
        s.href = it.h;
        s.textContent = it.t;
        li.appendChild(s);
        panel.appendChild(li);
      });
      wrap.appendChild(btn);
      wrap.appendChild(panel);
      var t = 0;
      function set(open) {
        clearTimeout(t);
        wrap.classList.toggle('r26x-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      btn.addEventListener('click', function (e) { e.preventDefault(); set(!wrap.classList.contains('r26x-open')); });
      if (FINE) {
        wrap.addEventListener('mouseenter', function () { set(true); });
        wrap.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { set(false); }, 180); });
      }
      wrap.addEventListener('focusout', function (e) { if (!wrap.contains(e.relatedTarget)) set(false); });
      wrap.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && wrap.classList.contains('r26x-open')) { set(false); btn.focus(); }
      });
      d.addEventListener('click', function (e) { if (!wrap.contains(e.target)) set(false); });
      panel.addEventListener('click', function () { set(false); });
    });
  }

  function mobileMenu() {
    var inner = d.querySelector('.r26-nav-inner');
    if (!inner) return;
    var burger = d.createElement('button');
    burger.className = 'r26x-burger';
    burger.setAttribute('aria-label', 'Open menu');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';
    inner.appendChild(burger);

    /* 1.9.6: no brand tag inside the menu. The nav bar now stays above the
       open menu (html.r26x-mopen), so its wordmark and the close X show. */
    var menu = d.createElement('nav');
    menu.className = 'r26x-menu';
    menu.setAttribute('aria-label', 'Mobile');
    var links = d.querySelectorAll('.r26-nav-links a.r26-nav-link'), k = 0;
    links.forEach(function (a, n) {
      /* 1.9.14: a nav pill (.r26-nav-ref-pill, the referral "$250+") is kept
         as its own badge, not run into the label text. */
      var pill = a.querySelector('.r26-nav-ref-pill');
      var lc = a.cloneNode(true);
      var lp = lc.querySelector('.r26-nav-ref-pill');
      if (lp) lp.parentNode.removeChild(lp);
      var label = (lc.textContent || '').trim();
      var items = subItems(a);
      if (!items.length) {
        var c = d.createElement('a');
        c.href = a.getAttribute('href');
        c.textContent = label;
        if (pill) {
          c.className = 'r26x-menu-ref';
          var mp = d.createElement('span');
          mp.className = 'r26x-mpill';
          mp.textContent = (pill.textContent || '').trim();
          c.appendChild(mp);
        }
        c.style.transitionDelay = (0.05 + k++ * 0.06) + 's';
        menu.appendChild(c);
        return;
      }
      /* 1.9.6: items with sub-links fold into a tap-to-open row, so the menu
         stays short and Book a Call stays on screen. The first sub-link goes
         where the parent link goes ("All services", "All resources"). */
      var id = 'r26x-ms-' + n;
      var row = d.createElement('button');
      row.type = 'button';
      row.className = 'r26x-menu-row';
      row.setAttribute('aria-expanded', 'false');
      row.setAttribute('aria-controls', id);
      row.textContent = label;
      row.style.transitionDelay = (0.05 + k++ * 0.06) + 's';
      var subs = d.createElement('div');
      subs.className = 'r26x-menu-subs';
      subs.id = id;
      subs.hidden = true;
      var all = d.createElement('a');
      all.href = a.getAttribute('href');
      all.textContent = 'All ' + label.toLowerCase();
      /* 1.9.14: if the first sub-link already goes where the parent goes
         ("Packages & pricing" -> /packages), it takes the "All ..." row's
         place instead of repeating it. */
      var first = items[0];
      var same = first && !first.g && first.h && new URL(first.h, location.href).href === new URL(all.href, location.href).href;
      if (same) { all.textContent = first.t; items = items.slice(1); }
      all.className = 'r26x-menu-sub';
      subs.appendChild(all);
      items.forEach(function (it) {
        if (it.g) {
          var g = d.createElement('div');
          g.className = 'r26x-menu-grp';
          g.textContent = it.g;
          subs.appendChild(g);
          return;
        }
        var sc = d.createElement('a');
        sc.href = it.h;
        sc.textContent = it.t;
        sc.className = it.hl ? 'r26x-menu-sub r26x-menu-hl' : 'r26x-menu-sub';
        subs.appendChild(sc);
      });
      row.addEventListener('click', function () {
        var open = row.getAttribute('aria-expanded') !== 'true';
        row.setAttribute('aria-expanded', open ? 'true' : 'false');
        subs.hidden = !open;
      });
      menu.appendChild(row);
      menu.appendChild(subs);
    });
    var cta = d.querySelector('.r26-nav-cta');
    if (cta) {
      var c2 = d.createElement('a');
      c2.href = cta.getAttribute('href');
      c2.textContent = cta.textContent;
      c2.className = 'r26x-menu-cta';
      c2.style.transitionDelay = (0.05 + k * 0.06) + 's';
      menu.appendChild(c2);
    }
    d.body.appendChild(menu);

    function set(open) {
      burger.classList.toggle('r26x-on', open);
      menu.classList.toggle('r26x-on', open);
      d.body.classList.toggle('r26x-lock', open);
      d.documentElement.classList.toggle('r26x-mopen', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () {
      set(!menu.classList.contains('r26x-on'));
    });
    menu.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      /* 1.9.3: a link to another page keeps the menu up until the next page
         paints. Closing it first faded the menu back over the old page for a
         beat (looked like a glitch on phones). Same-page #links still close. */
      var u; try { u = new URL(a.href, location.href); } catch (err) { set(false); return; }
      var samePage = u.origin === location.origin && u.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
      if (samePage || a.target === '_blank' || e.metaKey || e.ctrlKey) set(false);
    });
    /* back/forward cache restores the page as it was left: menu open */
    window.addEventListener('pageshow', function (e) { if (e.persisted) set(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') set(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 767) set(false);
    });
  }

  /* --------------------------------- mobile header Book a Call (B1)
     The pill doesn't fit beside the full wordmark on phones, so at the top
     the header is unchanged; past the hero the wordmark folds to the
     monogram (still read by screen readers) and the pill shows. */
  function navCta() {
    if (!d.querySelector('.r26-nav-cta')) return;
    var root = d.documentElement, on = false, raf = 0;
    function check() {
      raf = 0;
      var s = window.scrollY > window.innerHeight * 0.6;
      if (s !== on) { on = s; root.classList.toggle('r26x-navcta', s); }
    }
    window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
    check();
  }

  /* -------------------------------------- same-page anchors below the nav
     webflow.js scrolls #links to the very top, under the fixed nav. Capture
     phase so it runs first; skips anything already handled (the /booking
     script owns #book) and Webflow tab/slider/dropdown links. */
  function anchorOffset() {
    function go(id, smooth) {
      var t = d.getElementById(id);
      if (!t) return false;
      var nav = d.querySelector('.r26-nav');
      var y = t.getBoundingClientRect().top + window.pageYOffset - ((nav ? nav.getBoundingClientRect().height : 72) + 8);
      y = Math.max(0, y);
      if (window.__r26lenis && smooth && !REDUCED) window.__r26lenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: smooth && !REDUCED ? 'smooth' : 'auto' });
      return true;
    }
    d.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('data-w-tab') || a.getAttribute('role') === 'tab' || a.closest('.w-tabs,.w-slider,.w-dropdown,.w-lightbox')) return;
      var raw = a.getAttribute('href'), id;
      if (raw.charAt(0) === '#') id = raw.slice(1);
      else { /* 1.9.5: /resources#tools while already on /resources */
        var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
        if (u.origin !== location.origin || !u.hash || u.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) return;
        id = u.hash.slice(1);
      }
      id = decodeURIComponent(id);
      if (!id || !d.getElementById(id)) return;
      e.preventDefault();
      e.stopPropagation();
      var bg = d.querySelector('.r26x-burger.r26x-on');
      if (bg) bg.click();
      closeDropdowns(); /* this handler stops the click before the panel sees it */
      go(id, true);
      if (history.replaceState) history.replaceState(null, '', '#' + id);
    }, true);
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (h && h !== 'book' && d.getElementById(h)) {
      [0, 400, 1200].forEach(function (ms) { setTimeout(function () { go(h, false); }, ms); });
      window.addEventListener('load', function () { setTimeout(function () { go(h, false); }, 60); });
    }
  }

  /* ---------------------------------------- phone/email -> tap to call/mail */
  function autolink() {
    var RX = /\(813\)\s314-7552|info@buildwithbpp\.com/g, HAS = /\(813\)\s314-7552|info@buildwithbpp\.com/;
    var skip = 'a,button,script,style,noscript,textarea,select,option,label,svg,title,[contenteditable],#ci-root';
    var walker = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        return HAS.test(n.nodeValue) && p && !p.closest(skip) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    list.forEach(function (n) {
      var s = n.nodeValue, frag = d.createDocumentFragment(), last = 0, m;
      RX.lastIndex = 0;
      while ((m = RX.exec(s))) {
        frag.appendChild(d.createTextNode(s.slice(last, m.index)));
        var a = d.createElement('a');
        a.className = 'r26x-autolink';
        a.href = m[0].charAt(0) === '(' ? 'tel:+18133147552' : 'mailto:info@buildwithbpp.com';
        a.textContent = m[0];
        frag.appendChild(a);
        last = RX.lastIndex;
      }
      frag.appendChild(d.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  }

  /* ------------------------------ logo rows: even rows, no orphan logo */
  /* ------------------------------------------------ logo marquee (1.9.9)
     One client list for every strip, so a new client logo is one line here.
     Two copies of the set sit in the track; the track slides from -50% to 0
     (left to right) and loops seamlessly. The second copy is aria-hidden
     with empty alt text so screen readers hear each client once. */
  var LOGO_BASE = 'https://cdn.prod.website-files.com/699f9483b49696115c2aff2c/';
  var LOGOS = [
    ['69c937c365594898a9c54dc9_Tier%20One%20Solar.png', 'Tier 1 Solar', 100, 50],
    ['6adb9464b86e58b641766c18_cs-sfk-logo-240.png', 'SEEDFOLKids', 240, 130],
    ['69c93aadc8ba7a7dbd2a7dc3_Xtremely%20Clean.png', 'Xtremely Clean Janitorial Services', 100, 50],
    ['6adbaf284826b09289eee58f_client-logo-sipsies-lemonade.png', 'Sipsies Lemonade', 124, 100],
    ['69c937c3a53561d113dac9e4_Legacy%20Roofing%20And%20Construction.png', 'Legacy Roofing and Construction', 100, 50],
    ['69c937c3c7c47b666b3a1230_Remember%20Wynn.png', 'Remember Wynn Productions', 100, 50],
    ['6adbaf2a4826b09289eee663_client-logo-legacy-b-studio.png', 'Legacy B. Studio', 302, 100],
    ['69c93aadc63e739bf6d50b3b_WWCB.png', 'What We Could Be Exchange', 100, 50],
    ['69c937c3bbc98b6a8ed22ca5_Deedy%27s%20Senior%20care.png', "Deedy's Bryse Senior Care", 100, 50],
    ['69c7d7146047924493618260_Untitled%20(100%20x%20100%20px)%20(100%20x%2050%20px)%20(2).png', 'Black Business Bus Tour', 100, 50],
    ['69c937c303244279d3015cae_Grace%20walks.png', 'GraceWalks', 100, 50],
    ['69c82acf4974e4951ea38662_The%20Best%20Blue%20Velvet.png', 'The Best Blue Velvet', 100, 50]
  ];
  function marquee() {
    d.querySelectorAll('.r26-svc-trust-logos, .r26-proof-logos, .r26-hm-logos-set').forEach(function (box) {
      if (box.getAttribute('data-r26-mq')) return;
      var first = box.querySelector('img, imgraw');
      if (!first) return;
      var cls = (first.getAttribute('class') || '').split(/\s+/);
      cls = cls.filter(function (c, i) { return c && cls.indexOf(c) === i; }).join(' ');
      box.setAttribute('data-r26-mq', '1');
      [].slice.call(box.querySelectorAll('img, imgraw')).forEach(function (n) { n.parentNode.removeChild(n); });
      var vp = d.createElement('div');
      vp.className = 'r26x-mq';
      var track = d.createElement('div');
      track.className = 'r26x-mq-track';
      for (var k = 0; k < 2; k++) {
        var set = d.createElement('div');
        set.className = 'r26x-mq-set';
        if (k) set.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < LOGOS.length; i++) {
          var img = d.createElement('img');
          img.src = LOGO_BASE + LOGOS[i][0];
          img.alt = k ? '' : LOGOS[i][1];
          img.width = LOGOS[i][2]; img.height = LOGOS[i][3]; /* reserves each logo's width before it loads (no sideways shift) */
          if (cls) img.className = cls;
          img.decoding = 'async';
          set.appendChild(img);
        }
        track.appendChild(set);
      }
      vp.appendChild(track);
      box.appendChild(vp);
      box.classList.add('r26x-mq-host');
    });
  }

  function balanceLogos() {
    var rows = d.querySelectorAll('.r26-logos-row, .r26-proof-logos');
    if (!rows.length) return;
    function fit() {
      rows.forEach(function (row) {
        if (row.classList.contains('r26x-mq-host')) return;
        row.style.maxWidth = '';
        var kids = row.children, n = kids.length;
        if (n < 3) return;
        var w = 0;
        for (var i = 0; i < n; i++) w = Math.max(w, kids[i].getBoundingClientRect().width);
        if (!w) return;
        var gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        var per = Math.max(1, Math.floor((row.clientWidth + gap) / (w + gap)));
        if (per >= n) return;
        var even = Math.ceil(n / Math.ceil(n / per));
        row.style.maxWidth = Math.ceil(even * w + (even - 1) * gap + 2) + 'px';
        row.style.marginLeft = 'auto';
        row.style.marginRight = 'auto';
      });
    }
    var t = 0;
    function later() { clearTimeout(t); t = setTimeout(fit, 120); }
    fit();
    window.addEventListener('resize', later);
    /* lazy logos are 0px wide until they load */
    rows.forEach(function (row) {
      row.querySelectorAll('img').forEach(function (img) { if (!img.complete) img.addEventListener('load', later); });
    });
  }

  /* --------------------------------------------------- nav scroll state */
  function navState() {
    var nav = d.querySelector('.r26-nav');
    if (!nav) return;
    var on = false;
    function check() {
      var s = window.scrollY > 12;
      if (s !== on) { on = s; nav.classList.toggle('r26x-scrolled', s); }
    }
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  /* ----------------------------------------------------- magnetic pull */
  function magnetic() {
    if (REDUCED || !FINE) return;
    d.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var r = null;
      el.addEventListener('mouseenter', function () {
        r = el.getBoundingClientRect();
        el.style.transition = 'transform .18s ease-out';
      });
      el.addEventListener('mousemove', function (e) {
        if (!r) r = el.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height / 2);
        var m = 8 / Math.max(r.width / 2, 1);
        el.style.transform = 'translate(' + Math.max(-8, Math.min(8, dx * m * 2)) + 'px,' +
          Math.max(-6, Math.min(6, dy * 0.18)) + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
        el.style.transform = '';
        r = null;
      });
    });
  }

  /* ------------------------------------------------- card tilt + sheen */
  function tilt() {
    if (REDUCED || !FINE) return;
    var cards = d.querySelectorAll('.r26-pillar,.r26-tile,.r26-price-card,.r26-testi-card,.r26-steps-grid > div');
    cards.forEach(function (card) {
      card.classList.add('r26x-tilt');
      if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
      var sheen = d.createElement('div');
      sheen.className = 'r26x-sheen';
      card.appendChild(sheen);
      var rect = null, raf = 0, lx = 0, ly = 0;
      function apply() {
        raf = 0;
        var px = lx / rect.width, py = ly / rect.height;
        card.style.transform = 'translateY(-4px) perspective(900px) rotateX(' +
          ((0.5 - py) * 5).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 6).toFixed(2) + 'deg)';
        card.style.setProperty('--r26x-x', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--r26x-y', (py * 100).toFixed(1) + '%');
      }
      card.addEventListener('mouseenter', function () {
        rect = card.getBoundingClientRect();
        card.style.transition = 'transform .25s ease-out';
        setTimeout(function () { card.style.transition = 'transform .08s linear'; }, 260);
      });
      card.addEventListener('mousemove', function (e) {
        if (!rect) rect = card.getBoundingClientRect();
        lx = e.clientX - rect.left; ly = e.clientY - rect.top;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
        card.style.transform = '';
        rect = null;
      });
    });
  }

  /* ------------------------------------------------------ custom cursor */
  function cursor() {
    if (REDUCED || !FINE || !window.matchMedia('(hover: hover)').matches) return;
    var dot = d.createElement('div'); dot.className = 'r26x-dot'; dot.setAttribute('aria-hidden', 'true');
    var ring = d.createElement('div'); ring.className = 'r26x-ring'; ring.setAttribute('aria-hidden', 'true');
    d.body.appendChild(dot); d.body.appendChild(ring);
    var x = -100, y = -100, rx = -100, ry = -100, seen = false;
    d.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!seen) {
        seen = true; rx = x; ry = y;
        dot.style.opacity = '1'; ring.style.opacity = '1';
        d.documentElement.classList.add('r26x-cur');
        loop();
      }
    }, { passive: true });
    d.addEventListener('mouseleave', function () {
      d.documentElement.classList.remove('r26x-cur');
      dot.style.opacity = '0'; ring.style.opacity = '0';
    });
    d.addEventListener('mouseenter', function () {
      if (seen) { d.documentElement.classList.add('r26x-cur'); dot.style.opacity = '1'; ring.style.opacity = '1'; }
    });
    var HOT = 'a,button,[data-magnetic],.r26x-q,.r26x-burger,input,textarea,select';
    d.addEventListener('mouseover', function (e) {
      if (e.target.closest && e.target.closest(HOT)) ring.classList.add('r26x-hov');
    });
    d.addEventListener('mouseout', function (e) {
      if (e.target.closest && e.target.closest(HOT)) ring.classList.remove('r26x-hov');
    });
    function loop() {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      dot.style.transform = 'translate(' + (x - 3) + 'px,' + (y - 3) + 'px)';
      ring.style.transform = 'translate(' + (rx - ring.offsetWidth / 2) + 'px,' + (ry - ring.offsetHeight / 2) + 'px)';
      requestAnimationFrame(loop);
    }
  }

  /* ------------------------------------------------ split-text reveal */
  function splitReveal() {
    if (REDUCED) return;
    /* 1.9.8: phones skip it; the word spans re-flowed the H1 and shifted the page */
    if (window.matchMedia('(max-width: 767px)').matches) return;
    /* 1.9.2: the home H1 used to wait for gsap + SplitText downloads before it
       could show (largest paint 3.8-6.4s on phones). The CSS word reveal starts
       on the next frame with no network dependency. */
    var hero = d.querySelector('.r26-hero-h1');
    cssWordReveal(hero || d.querySelector('.r26-subhero-h1'));
  }

  function cssWordReveal(el) {
    if (!el || el.dataset.r26xSplit) return;
    el.dataset.r26xSplit = '1';
    var frag = d.createDocumentFragment();
    var i = 0;
    function wrapTok(node) {
      var w = d.createElement('span'); w.className = 'r26x-w';
      var wi = d.createElement('span'); wi.className = 'r26x-wi';
      wi.style.transitionDelay = (i++ * 0.055) + 's';
      wi.appendChild(node);
      w.appendChild(wi);
      return w;
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (tok) {
          if (!tok) return;
          if (/^\s+$/.test(tok)) frag.appendChild(d.createTextNode(' '));
          else frag.appendChild(wrapTok(d.createTextNode(tok)));
        });
      } else if (n.tagName === 'BR') {
        frag.appendChild(n);
      } else {
        frag.appendChild(wrapTok(n));
      }
    });
    el.textContent = '';
    el.appendChild(frag);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add('r26x-go'); });
    });
  }

  /* ---------------------------------------------------------- parallax */
  function parallax() {
    if (REDUCED) return;
    var hv = FINE ? d.querySelector('.r26-hero-visual') : null; /* touch: no scroll-linked transform */
    var sh = window.innerWidth >= 768 ? d.querySelector('.r26-subhero-inner') : null; /* subhero parallax off on mobile (felt like the section scrolled with you) */
    if (!hv && !sh) return;
    var raf = 0;
    function apply() {
      raf = 0;
      var s = window.scrollY;
      if (hv && s < window.innerHeight) hv.style.transform = 'translateY(' + (s * -0.08).toFixed(1) + 'px)';
      if (sh && s < window.innerHeight) sh.style.transform = 'translateY(' + (s * 0.12).toFixed(1) + 'px)';
    }
    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  /* ----------------------------------------------------------- CTA glow */
  function ctaGlow() {
    d.querySelectorAll('.r26-cta').forEach(function (s) {
      var g = d.createElement('div');
      g.className = 'r26x-glow';
      g.setAttribute('aria-hidden', 'true');
      s.insertBefore(g, s.firstChild);
    });
  }

  /* ========================================================== 3D layer */
  function makeRenderLoop(renderer, host, draw) {
    var active = true, visible = true;
    var io = new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
    }, { rootMargin: '120px' });
    io.observe(host);
    d.addEventListener('visibilitychange', function () { active = !d.hidden; });
    var clock = 0, last = performance.now();
    (function frame(now) {
      requestAnimationFrame(frame);
      if (!active || !visible || (LITE && scrolling(now))) { last = now; return; }
      if (LITE && now - last < 31) return; /* ~30fps on touch: the dots drift slowly */
      clock += Math.min(now - last, 100) / 1000;
      last = now;
      draw(clock);
    })(last);
  }

  function fitRenderer(THREE, host) {
    var r = new THREE.WebGLRenderer({ alpha: true, antialias: !LITE, powerPreference: 'low-power' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, LITE ? 1.5 : 2));
    r.setSize(host.clientWidth, host.clientHeight);
    return r;
  }

  function watchResize(host, renderer, camera) {
    if (!window.ResizeObserver) return;
    new ResizeObserver(function () {
      var w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }).observe(host);
  }

  function sceneLights(THREE, scene) {
    scene.add(new THREE.AmbientLight(0xbcd2e2, 0.75));
    var key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(5, 8, 6); scene.add(key);
    var fill = new THREE.DirectionalLight(STEEL, 0.5); fill.position.set(-4, 2, -6); scene.add(fill);
    var rim = new THREE.PointLight(GOLD, 1.3, 40); rim.position.set(-6, -3, 6); scene.add(rim);
  }

  /* ====================== Home hero: "chaos to command center" dashboard.
     Scroll-driven. On landing it is pure chaos: real business icons (Lucide)
     scattered and drifting. As the visitor scrolls, the clutter sweeps into a
     clean, polished command-center dashboard (header, stat tiles with delta
     chips, a live area chart, an activity feed). Scroll back up and it returns
     to chaos. Vanilla 2D canvas, no WebGL, no deps. Reduced-motion and <768px
     render the settled dashboard as one static frame; the CSS stand-in is the
     no-JS fallback. */
  function heroDashboard(mount) {
    var ICO={"dollar-sign":{"p":["M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],"l":[[12.0,2.0,12.0,22.0]]},"clock":{"p":["M12 6v6l4 2"],"c":[[12.0,12.0,10.0]]},"circle-check":{"p":["m9 12 2 2 4-4"],"c":[[12.0,12.0,10.0]]},"calendar":{"p":["M8 2v4","M16 2v4","M3 10h18"],"r":[[3.0,4.0,18.0,18.0,2.0]]},"mail":{"p":["m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"],"r":[[2.0,4.0,20.0,16.0,2.0]]},"users":{"p":["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2","M16 3.128a4 4 0 0 1 0 7.744","M22 21v-2a4 4 0 0 0-3-3.87"],"c":[[9.0,7.0,4.0]]},"phone":{"p":["M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"]},"folder":{"p":["M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"]},"trending-up":{"p":["M16 7h6v6","m22 7-8.5 8.5-5-5L2 17"]},"file-text":{"p":["M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z","M14 2v5a1 1 0 0 0 1 1h5","M10 9H8","M16 13H8","M16 17H8"]},"message-square":{"p":["M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z"]},"bar-chart-3":{"p":["M3 3v16a2 2 0 0 0 2 2h16","M18 17V9","M13 17V5","M8 17v-3"]}};
    var STATIC_FRAME = REDUCED;
    if (getComputedStyle(mount).position === 'static') mount.style.position = 'relative';
    var canvas = d.createElement('canvas');
    canvas.className = 'r26x-c3d';
    canvas.setAttribute('aria-hidden', 'true');
    mount.appendChild(canvas);
    mount.classList.add('r26x-3d-live');
    var ctx = canvas.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, LITE ? 1.5 : 2);
    var W = 0, H = 0, P = { w: 0, h: 0, x: 0, y: 0 };

    function size() {
      W = mount.clientWidth; H = mount.clientHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var pw = Math.min(W * 0.97, H * 1.46);
      var ph = pw * 0.66;
      if (ph > H * 0.95) { ph = H * 0.95; pw = ph / 0.66; }
      P = { w: pw, h: ph, x: (W - pw) / 2, y: (H - ph) / 2 };
    }
    size();

    function ease(x) { return 1 - Math.pow(1 - x, 4); }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function lerp(a, b, e) { return a + (b - a) * e; }
    function rr(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
    /* real Lucide icon (24x24) stroked at (cx,cy) sized s, in color */
    function icon(name, cx, cy, s, color, alpha) {
      var ic = ICO[name]; if (!ic) return;
      ctx.save();
      ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var k = s / 24;
      ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-12, -12);
      ctx.lineWidth = 1.9 / k;
      if (ic.r) ic.r.forEach(function (a) { rr(a[0], a[1], a[2], a[3], a[4]); ctx.stroke(); });
      if (ic.c) ic.c.forEach(function (c) { ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, 6.2832); ctx.stroke(); });
      if (ic.l) ic.l.forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
      if (ic.p) ic.p.forEach(function (dd) { ctx.stroke(new Path2D(dd)); });
      ctx.restore();
    }

    /* pieces in panel-local coords (0..1 of the panel); fixed scatter seeds */
    function mk(type, lx, ly, lw, lh, opt, depth) {
      var ang = Math.random() * Math.PI * 2;
      var dist = 0.95 + Math.random() * 0.85;
      return {
        type: type, lx: lx, ly: ly, lw: lw, lh: lh, opt: opt || {}, depth: depth,
        sdx: Math.cos(ang) * dist, sdy: Math.sin(ang) * dist * 0.8,
        srot: (Math.random() - 0.5) * 1.0, sscale: 0.55 + Math.random() * 0.45,
        ph: Math.random() * 6.283
      };
    }
    var GOLD = '#F1BE5C', GOLDD = '#D4A63E', STEEL = '#5987A5', GREEN = '#16A34A', NAVY = '#044771';
    var pieces = [
      mk('header', 0.045, 0.04, 0.91, 0.13, {}, 0.5),
      mk('tile', 0.045, 0.225, 0.27, 0.245, { icon: 'dollar-sign', tint: 'gold' }, 1.0),
      mk('tile', 0.365, 0.225, 0.27, 0.245, { icon: 'clock', tint: 'steel' }, 1.0),
      mk('tile', 0.685, 0.225, 0.27, 0.245, { icon: 'circle-check', tint: 'green' }, 1.0),
      mk('chart', 0.045, 0.53, 0.585, 0.42, {}, 0.82),
      mk('row', 0.665, 0.53, 0.29, 0.122, { icon: 'file-text', tint: 'gold' }, 0.72),
      mk('row', 0.665, 0.679, 0.29, 0.122, { icon: 'message-square', tint: 'steel' }, 0.72),
      mk('row', 0.665, 0.828, 0.29, 0.122, { icon: 'users', tint: 'green' }, 0.72)
    ];
    pieces.forEach(function (p, i) { p.idx = i; });
    var noiseGl = ['calendar', 'mail', 'phone', 'folder', 'trending-up', 'file-text', 'dollar-sign', 'message-square', 'users', 'clock', 'circle-check', 'bar-chart-3'];
    var noise = [];
    for (var ni = 0; ni < 12; ni++) {
      noise.push({
        nx: 0.08 + Math.random() * 0.84, ny: 0.06 + Math.random() * 0.88,
        g: noiseGl[ni % noiseGl.length], s: 0.6 + Math.random() * 0.7,
        ph: Math.random() * 6.283, sp: 0.4 + Math.random() * 0.6,
        rot: (Math.random() - 0.5) * 0.6
      });
    }
    function tintCol(t) { return t === 'gold' ? GOLDD : t === 'green' ? GREEN : STEEL; }
    function tintBg(t) {
      return t === 'gold' ? 'rgba(241,190,92,.16)' : t === 'green' ? 'rgba(22,163,74,.12)' : 'rgba(89,135,165,.13)';
    }

    function drawPiece(p, gx, gy, gw, gh, e, alpha, t) {
      ctx.save();
      ctx.globalAlpha = alpha;
      var cx = gx + gw / 2, cy = gy + gh / 2;
      ctx.translate(cx, cy);
      ctx.rotate(lerp(p.srot, 0, e));
      var sc = lerp(p.sscale, 1, e);
      ctx.scale(sc, sc);
      ctx.translate(-gw / 2, -gh / 2);
      if (p.type === 'header') {
        var hg = ctx.createLinearGradient(0, 0, gw, gh);
        hg.addColorStop(0, '#044771'); hg.addColorStop(1, '#033359');
        ctx.fillStyle = hg; rr(0, 0, gw, gh, gh * 0.26); ctx.fill();
        var my = gh / 2;
        /* brand square + title bar (left) */
        ctx.fillStyle = '#F1BE5C'; rr(gh * 0.34, my - gh * 0.22, gh * 0.44, gh * 0.44, gh * 0.13); ctx.fill();
        ctx.fillStyle = 'rgba(3,51,89,.85)'; rr(gh * 0.45, my - gh * 0.04, gh * 0.22, gh * 0.08, gh * 0.04); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; rr(gh * 0.95, my - gh * 0.09, gw * 0.18, gh * 0.18, gh * 0.09); ctx.fill();
        /* search pill (center) */
        ctx.fillStyle = 'rgba(255,255,255,.10)'; rr(gw * 0.42, my - gh * 0.2, gw * 0.2, gh * 0.4, gh * 0.2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();
        /* live pill + avatar (right) */
        var lp = STATIC_FRAME ? 0.6 : Math.sin(t * 2.4) * 0.5 + 0.5;
        var px = gw - gh * 1.5;
        ctx.fillStyle = 'rgba(241,190,92,.16)'; rr(px, my - gh * 0.2, gh * 1.0, gh * 0.4, gh * 0.2); ctx.fill();
        ctx.fillStyle = 'rgba(241,190,92,' + (0.5 + lp * 0.5) + ')';
        ctx.beginPath(); ctx.arc(px + gh * 0.24, my, gh * 0.1, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; rr(px + gh * 0.42, my - gh * 0.06, gh * 0.42, gh * 0.12, gh * 0.06); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        ctx.beginPath(); ctx.arc(gw - gh * 0.42, my, gh * 0.26, 0, 6.2832); ctx.fill();
      } else if (p.type === 'tile') {
        ctx.save();
        ctx.shadowColor = 'rgba(15,40,75,.10)'; ctx.shadowBlur = gh * 0.12; ctx.shadowOffsetY = gh * 0.05;
        ctx.fillStyle = '#ffffff'; rr(0, 0, gw, gh, gh * 0.16); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ECF0F5'; ctx.lineWidth = 1; rr(0, 0, gw, gh, gh * 0.16); ctx.stroke();
        var cs = gh * 0.42;
        ctx.fillStyle = tintBg(p.opt.tint); rr(gw * 0.12, gh * 0.16, cs, cs, cs * 0.3); ctx.fill();
        icon(p.opt.icon, gw * 0.12 + cs / 2, gh * 0.16 + cs / 2, cs * 0.62, tintCol(p.opt.tint), 1);
        /* delta chip top-right */
        var dw = gw * 0.26, dh = gh * 0.2, dx = gw - dw - gw * 0.1, dy = gh * 0.18;
        ctx.fillStyle = 'rgba(22,163,74,.12)'; rr(dx, dy, dw, dh, dh * 0.5); ctx.fill();
        ctx.fillStyle = GREEN;
        ctx.beginPath();
        ctx.moveTo(dx + dw * 0.26, dy + dh * 0.64); ctx.lineTo(dx + dw * 0.36, dy + dh * 0.36);
        ctx.lineTo(dx + dw * 0.46, dy + dh * 0.64); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(22,163,74,.85)'; rr(dx + dw * 0.54, dy + dh * 0.4, dw * 0.32, dh * 0.2, dh * 0.1); ctx.fill();
        /* value + label */
        ctx.fillStyle = '#1A2B3C'; rr(gw * 0.12, gh * 0.66, gw * 0.52, gh * 0.15, gh * 0.06); ctx.fill();
        ctx.fillStyle = '#C2CCD8'; rr(gw * 0.12, gh * 0.86, gw * 0.36, gh * 0.07, gh * 0.035); ctx.fill();
      } else if (p.type === 'chart') {
        ctx.save();
        ctx.shadowColor = 'rgba(15,40,75,.10)'; ctx.shadowBlur = gh * 0.07; ctx.shadowOffsetY = gh * 0.025;
        ctx.fillStyle = '#ffffff'; rr(0, 0, gw, gh, gh * 0.085); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#ECF0F5'; ctx.lineWidth = 1; rr(0, 0, gw, gh, gh * 0.085); ctx.stroke();
        /* title + legend */
        ctx.fillStyle = '#1A2B3C'; rr(gw * 0.06, gh * 0.1, gw * 0.26, gh * 0.085, gh * 0.04); ctx.fill();
        ctx.fillStyle = '#C2CCD8'; rr(gw * 0.06, gh * 0.225, gw * 0.16, gh * 0.06, gh * 0.03); ctx.fill();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(gw * 0.78, gh * 0.14, gh * 0.028, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#C2CCD8'; rr(gw * 0.81, gh * 0.115, gw * 0.12, gh * 0.05, gh * 0.025); ctx.fill();
        var ix = gw * 0.06, iw = gw * 0.88, iy = gh * 0.36, ih = gh * 0.5, base = iy + ih;
        ctx.strokeStyle = '#F1F4F8'; ctx.lineWidth = 1;
        for (var gl = 0; gl <= 3; gl++) {
          var yy = iy + ih * gl / 3;
          ctx.beginPath(); ctx.moveTo(ix, yy); ctx.lineTo(ix + iw, yy); ctx.stroke();
        }
        var hs = [0.30, 0.46, 0.40, 0.62, 0.55, 0.74, 0.92];
        var lprog = STATIC_FRAME ? 1 : e;
        var pts = [];
        for (var bi = 0; bi < hs.length; bi++) {
          var hv = hs[bi];
          if (!STATIC_FRAME && bi === hs.length - 1) hv += Math.sin(t * 1.6) * 0.04;
          pts.push({ x: ix + iw * bi / (hs.length - 1), y: base - ih * hv * lprog });
        }
        /* area fill under the line */
        var ag = ctx.createLinearGradient(0, iy, 0, base);
        ag.addColorStop(0, 'rgba(241,190,92,.28)'); ag.addColorStop(1, 'rgba(241,190,92,0)');
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.moveTo(pts[0].x, base);
        for (var pa = 0; pa < pts.length; pa++) ctx.lineTo(pts[pa].x, pts[pa].y);
        ctx.lineTo(pts[pts.length - 1].x, base); ctx.closePath(); ctx.fill();
        /* gold line */
        ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(1.8, gh * 0.028); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        for (var pl = 0; pl < pts.length; pl++) { if (pl === 0) ctx.moveTo(pts[pl].x, pts[pl].y); else ctx.lineTo(pts[pl].x, pts[pl].y); }
        ctx.stroke();
        var ep = pts[pts.length - 1];
        var dpulse = STATIC_FRAME ? 0.5 : Math.sin(t * 2.6) * 0.5 + 0.5;
        ctx.fillStyle = 'rgba(241,190,92,' + (0.18 + dpulse * 0.22) + ')';
        ctx.beginPath(); ctx.arc(ep.x, ep.y, gh * 0.055 + dpulse * gh * 0.02, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ep.x, ep.y, gh * 0.034, 0, 6.2832); ctx.fill();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(ep.x, ep.y, gh * 0.02, 0, 6.2832); ctx.fill();
      } else if (p.type === 'row') {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ECF0F5'; ctx.lineWidth = 1;
        rr(0, 0, gw, gh, gh * 0.24); ctx.fill(); ctx.stroke();
        var av = gh * 0.56;
        ctx.fillStyle = tintBg(p.opt.tint);
        ctx.beginPath(); ctx.arc(gh * 0.5 + av / 2 - gh * 0.06, gh * 0.5, av / 2, 0, 6.2832); ctx.fill();
        icon(p.opt.icon, gh * 0.5 + av / 2 - gh * 0.06, gh * 0.5, av * 0.56, tintCol(p.opt.tint), 1);
        var tx2 = gh * 0.5 + av + gh * 0.06;
        ctx.fillStyle = '#334155'; rr(tx2, gh * 0.28, gw * 0.4, gh * 0.15, gh * 0.075); ctx.fill();
        ctx.fillStyle = '#C2CCD8'; rr(tx2, gh * 0.56, gw * 0.28, gh * 0.11, gh * 0.055); ctx.fill();
        ctx.fillStyle = 'rgba(22,163,74,.14)';
        ctx.beginPath(); ctx.arc(gw - gh * 0.42, gh * 0.5, gh * 0.16, 0, 6.2832); ctx.fill();
        ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(gw - gh * 0.42, gh * 0.5, gh * 0.08, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    }

    var smx = 0, smy = 0, mx = 0, my = 0, sp = STATIC_FRAME ? 1 : 0;
    var MOB = window.innerWidth < 768;
    function calcDist() { return MOB ? clamp(window.innerHeight * 0.62, 430, 560) : clamp(window.innerHeight * 0.45, 260, 440); }
    var DIST = calcDist();
    var HOLD = MOB ? 80 : 0; /* mobile: hold full chaos for the first bit of scroll, then assemble more slowly */
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var gp = ease(sp);
      var floatY = STATIC_FRAME ? 0 : Math.sin(t * 0.7) * H * 0.005 * gp;
      var ox = smx * P.w * 0.028, oy = smy * P.h * 0.028 + floatY;

      if (gp > 0.02) {
        var cx0 = P.x + P.w / 2 + ox, cy0 = P.y + P.h / 2 + oy;
        var g = ctx.createRadialGradient(cx0, cy0, P.w * 0.1, cx0, cy0, P.w * 0.78);
        g.addColorStop(0, 'rgba(241,190,92,' + (0.11 * gp) + ')');
        g.addColorStop(1, 'rgba(241,190,92,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.globalAlpha = gp;
        ctx.shadowColor = 'rgba(3,33,73,0.5)'; ctx.shadowBlur = P.w * 0.07; ctx.shadowOffsetY = P.h * 0.045;
        ctx.fillStyle = '#FBFCFE';
        rr(P.x + ox - P.w * 0.015, P.y + oy - P.h * 0.015, P.w * 1.03, P.h * 1.03, P.h * 0.075);
        ctx.fill();
        ctx.restore();
      }

      var nAlpha = STATIC_FRAME ? 0 : (MOB ? Math.pow(1 - clamp(sp, 0, 1), 2) : (1 - gp)) * 0.95;
      if (nAlpha > 0.01) {
        for (var k = 0; k < noise.length; k++) {
          var nn = noise[k];
          var dxx = Math.sin(t * nn.sp + nn.ph) * P.w * 0.028;
          var dyy = Math.cos(t * nn.sp * 0.8 + nn.ph) * P.h * 0.038;
          var ncx = P.x + nn.nx * P.w + dxx + ox * nn.s;
          var ncy = P.y + nn.ny * P.h + dyy + oy * nn.s;
          ctx.save(); ctx.translate(ncx, ncy); ctx.rotate(nn.rot + Math.sin(t * 0.5 + nn.ph) * 0.12);
          icon(nn.g, 0, 0, P.h * 0.11 * nn.s, '#86AAC4', nAlpha);
          ctx.restore();
        }
      }

      for (var i = 0; i < pieces.length; i++) {
        var p = pieces[i];
        var e = STATIC_FRAME ? 1 : ease(clamp((sp - i * 0.022) * 1.16, 0, 1));
        var tx = P.x + p.lx * P.w, ty = P.y + p.ly * P.h, tw = p.lw * P.w, th = p.lh * P.h;
        var drift = STATIC_FRAME ? 0 : (1 - e);
        var jx = Math.sin(t * 0.9 + p.ph) * P.w * 0.018 * drift;
        var jy = Math.cos(t * 0.8 + p.ph) * P.h * 0.028 * drift;
        var sx = tx + p.sdx * P.w * 0.42 * drift + jx;
        var sy = ty + p.sdy * P.h * 0.5 * drift + jy;
        var gx = lerp(sx, tx, e) + ox * p.depth;
        var gy = lerp(sy, ty, e) + oy * p.depth;
        var al = STATIC_FRAME ? 1 : clamp(e * 1.5, 0, 1);
        if (al > 0.01) drawPiece(p, gx, gy, tw, th, e, al, t);
      }
    }

    var raf = 0, active = true, visible = true;
    if (STATIC_FRAME) { draw(0); }
    else {
      (mount.closest('section') || d.body).addEventListener('mousemove', function (e) {
        if (!FINE) return;
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { rootMargin: '160px' }).observe(mount);
      }
      d.addEventListener('visibilitychange', function () { active = !d.hidden; });
      var t0 = performance.now(), last = t0;
      (function frame(now) {
        raf = requestAnimationFrame(frame);
        if (!active || !visible) { last = now; return; }
        var target = clamp((window.scrollY - HOLD) / DIST, 0, 1);
        /* touch + not scrolling + nearly settled: 30fps is plenty for the ambient drift */
        if (LITE && !scrolling(now) && Math.abs(target - sp) < 0.002 && now - last < 31) return;
        var k = Math.min(now - last, 100) / 16.667; last = now; /* frame-rate independent easing */
        sp += (target - sp) * (1 - Math.pow(1 - 0.14, k));
        smx += (mx - smx) * (1 - Math.pow(0.95, k)); smy += (my - smy) * (1 - Math.pow(0.95, k));
        draw((now - t0) / 1000);
      })(t0);
    }
    if (window.ResizeObserver) new ResizeObserver(function () {
      if (!mount.clientWidth) return;
      size(); MOB = window.innerWidth < 768; DIST = calcDist(); HOLD = MOB ? 80 : 0;
      if (STATIC_FRAME) draw(0);
    }).observe(mount);
  }

  /* Subhero constellation: networked node-sphere (denser on About) */
  function constellation(THREE, section, opts) {
    var host = d.createElement('div');
    host.className = 'r26x-sub3d';
    section.insertBefore(host, section.firstChild);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(40, section.clientWidth / Math.max(section.clientHeight, 1), 0.1, 50);
    camera.position.set(0, 0, 6);
    var renderer = fitRenderer(THREE, host);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    host.appendChild(renderer.domElement);

    var group = new THREE.Group();
    group.position.x = opts.x;
    scene.add(group);

    var R = opts.r, N = opts.n;
    var pts = [];
    for (var i = 0; i < N; i++) {
      var phi = Math.acos(1 - 2 * (i + 0.5) / N);
      var theta = Math.PI * (1 + Math.sqrt(5)) * i;
      pts.push(new THREE.Vector3(
        R * Math.cos(theta) * Math.sin(phi),
        R * Math.sin(theta) * Math.sin(phi),
        R * Math.cos(phi)
      ));
    }
    function pointCloud(list, color, size, opacity) {
      var arr = new Float32Array(list.length * 3);
      list.forEach(function (v, j) { arr.set([v.x, v.y, v.z], j * 3); });
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({
        color: color, size: size, transparent: true, opacity: opacity, sizeAttenuation: true
      }));
    }
    var goldPts = [], steelPts = [];
    pts.forEach(function (v, j) { (j % 4 === 0 ? goldPts : steelPts).push(v); });
    group.add(pointCloud(goldPts, GOLD, 0.11, 0.95));
    group.add(pointCloud(steelPts, 0x9fc0d6, 0.07, 0.75));

    var segs = [];
    var maxD = R * opts.link;
    for (var a = 0; a < N; a++) {
      for (var b2 = a + 1; b2 < N; b2++) {
        if (pts[a].distanceTo(pts[b2]) < maxD) segs.push(pts[a], pts[b2]);
      }
    }
    var larr = new Float32Array(segs.length * 3);
    segs.forEach(function (v, j) { larr.set([v.x, v.y, v.z], j * 3); });
    var lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(larr, 3));
    group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({
      color: STEEL, transparent: true, opacity: opts.lineOpacity
    })));

    var mx = 0, smx = 0, my = 0, smy = 0;
    section.addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    makeRenderLoop(renderer, section, function (t) {
      smx += (mx - smx) * 0.03; smy += (my - smy) * 0.03;
      group.rotation.y = t * 0.05 + smx * 0.22;
      group.rotation.x = 0.18 + smy * 0.12;
      renderer.render(scene, camera);
    });
    watchResize(host, renderer, camera);
    requestAnimationFrame(function () { host.classList.add('r26x-in'); });
  }

  /* Home hero canvas: cheap enough to run everywhere; mobile/reduced-motion
     get the settled dashboard as one static frame inside heroDashboard. */
  function initHero() {
    var heroMount = d.querySelector('[data-hero-3d]');
    if (!heroMount) return;
    try { heroDashboard(heroMount); }
    catch (e) { /* leave the CSS stand-in in place */ }
  }

  /* Subhero constellations (about/packages/booking/referral/service pages)
     use Three.js; the home page never loads it. */
  function init3D() {
    /* 1.9.4 (Eli 10/20, phone still felt laggy after 1.9.2): no 3D dots on
       phones; tablets and desktop keep them. */
    if (REDUCED || window.innerWidth < 768) return;
    var subhero = d.querySelector('.r26-subhero');
    if (!subhero) return;
    function start() {
      import(THREE_URL).then(function (THREE) {
        try {
          var about = /^\/about(-redesign)?\/?$/.test(PATH);
          constellation(THREE, subhero, about
            ? { n: 130, r: 2.3, x: 2.1, link: 0.42, lineOpacity: 0.3 }
            : { n: 80, r: 2.6, x: 2.4, link: 0.4, lineOpacity: 0.18 });
        } catch (e) { /* leave the flat subhero in place */ }
      }).catch(function () { /* CDN unavailable: flat subhero remains */ });
    }
    if (d.readyState === 'complete') setTimeout(start, 50);
    else window.addEventListener('load', function () { setTimeout(start, 50); });
  }

  /* --------------------------------------------------------------- boot */
  function boot() {
    fixRawImages();
    marquee();
    repairLinks();
    autolink();
    brandLogo();
    videoFacade();
    slider();
    accordion();
    mobileMenu();
    navSub();
    navState();
    navCta();
    anchorOffset();
    balanceLogos();
    /* 1.9.7: a page opts out of decorative motion with data-r26-calm on any
       element (cursor, tilt, magnetic, split text, parallax, glow, hero canvas,
       3D). Nav, menus, links, images, sliders and accordions still run. */
    if (d.querySelector('[data-r26-calm]')) { d.documentElement.classList.add('r26x-calm'); return; }
    magnetic();
    tilt();
    cursor();
    splitReveal();
    parallax();
    ctaGlow();
    initHero();
    init3D();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
