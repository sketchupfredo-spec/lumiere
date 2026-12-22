"use strict";
/* Lumière : l'app dans un boîtier de posemètre.
   Dôme blanc en haut (toucher = mesurer la lumière avec le Sony), corps noir laqué, écran encastré
   (onglets + contenu qui défile), touches de fonction et bouton MENU en bas.
   Désactivable dans Matériel (« Habillage posemètre »). */
(function () {

  document.head.insertAdjacentHTML('beforeend', `<style>
html,body{height:100%;overflow:hidden}
body{padding:0!important;background:#000!important}
#dev{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;padding:env(safe-area-inset-top) 6px env(safe-area-inset-bottom);background:radial-gradient(90% 50% at 50% 0%,#1b1c20,#000 70%)}
#dev-dome{flex:none;height:64px;width:100%;display:flex;justify-content:center;align-items:flex-end;position:relative;z-index:2;margin-bottom:-18px}
#dev-dome .collar{position:relative;width:104px;height:104px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#4a4c52 0%,#1b1c20 55%,#060607 100%);box-shadow:0 5px 12px rgba(0,0,0,.85),inset 0 2px 1px rgba(255,255,255,.18),inset 0 -3px 6px rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;transform:translateY(34px);cursor:pointer}
#dev-dome .collar::before{content:'';position:absolute;inset:6px;border-radius:50%;background:repeating-conic-gradient(#2c2e33 0 4deg,#141518 4deg 8deg);box-shadow:inset 0 0 0 1px #000}
#dev-dome .ball{position:relative;z-index:1;width:76px;height:76px;border-radius:50%;background:radial-gradient(ellipse 22% 14% at 38% 24%,#fff 0 40%,rgba(255,255,255,0) 100%),radial-gradient(ellipse 40% 18% at 50% 86%,rgba(255,250,240,.75) 0 30%,rgba(255,255,255,0) 100%),radial-gradient(circle at 44% 36%,#fff 0%,#fbfaf7 22%,#ecebe6 48%,#d3d1cb 72%,#a8a6a0 92%,#8c8a85 100%);box-shadow:inset 0 -8px 12px rgba(70,66,60,.45),inset 3px 4px 8px rgba(255,255,255,.95),0 0 0 2px #0b0b0c,0 6px 10px rgba(0,0,0,.75)}
#dev-dome .ball::after{content:'';position:absolute;inset:0;border-radius:50%;opacity:.05;mix-blend-mode:multiply;background:radial-gradient(circle,rgba(0,0,0,.5) 0 .6px,transparent .8px) 0 0/3px 3px,radial-gradient(circle,rgba(0,0,0,.35) 0 .5px,transparent .8px) 1.5px 1.5px/3px 3px}
#dev-dome .ball{transition:background .15s,box-shadow .15s}
#dev-dome .collar.press .ball{background:radial-gradient(ellipse 22% 14% at 38% 24%,#fff 0 40%,rgba(255,255,255,0) 100%),radial-gradient(circle at 44% 36%,#fff3e0 0%,#ffd8a6 35%,#ffb15a 70%,#e0811c 100%);box-shadow:inset 0 -8px 12px rgba(120,60,0,.35),0 0 0 2px #0b0b0c,0 0 20px rgba(255,159,46,.75)}
#dev-body{flex:1;min-height:0;width:100%;max-width:470px;display:flex;flex-direction:column;align-items:stretch;position:relative;border-radius:38px 38px 46px 46px;background:linear-gradient(165deg,#2a2b30 0%,#121316 22%,#060607 60%,#121316 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 0 0 1px rgba(255,255,255,.05),0 10px 30px rgba(0,0,0,.8);padding:44px 26px 8px 12px}
#dev-body::before,#dev-body::after{content:'';position:absolute;top:22%;width:5px;height:60px;border-radius:3px;background:linear-gradient(#2c2e33,#0d0e10);box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
#dev-body::before{left:-4px}#dev-body::after{right:-4px;top:30%}
#dev-brand{flex:none;text-align:center;font-weight:800;line-height:1.35;padding-top:10px;letter-spacing:5px;font-size:15px;margin:0 0 8px;background:linear-gradient(180deg,#f4f5f7,#a9adb5 55%,#e6e8eb);-webkit-background-clip:text;background-clip:text;color:transparent}
#dev-screen{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;border-radius:14px;background:#060607;border:6px solid #0b0c0e;outline:1px solid #2c2e34;box-shadow:inset 0 0 18px rgba(0,0,0,.9);position:relative}
#dev-screen #topbar{padding-top:0;border-radius:8px 8px 0 0}
#dev-screen #topbar header{display:none}
#dev-screen #topbar nav{padding-top:8px}
#dev-screen .card{margin:10px 8px}
#dev-scroll{position:absolute;right:3px;width:20px;z-index:3;touch-action:none;cursor:pointer}
#dev-scroll::before{content:'';position:absolute;left:7px;top:2px;bottom:2px;width:5px;border-radius:3px;background:linear-gradient(90deg,#6f737b,#b9bdc4 50%,#6f737b);box-shadow:inset 0 1px 2px rgba(0,0,0,.7),0 0 0 1px #000}
#dev-thumb{position:absolute;left:2px;width:15px;min-height:44px;border-radius:8px;background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.18) 2px 3px),linear-gradient(90deg,#9ea2aa 0%,#f4f5f7 35%,#ffffff 50%,#d4d7dc 65%,#8d9199 100%);border:1px solid #c9ccd2;box-shadow:0 0 0 1px #000,0 2px 6px rgba(0,0,0,.9),inset 0 1px 0 #fff}
#dev-scroll.drag #dev-thumb,#dev-thumb:active{background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.25) 2px 3px),linear-gradient(90deg,#c46d0f,#ffc27a 45%,#ff9f2e 60%,#c46d0f);border-color:#ffb766}
#dev-scroll[hidden]{display:none}
html.night #dev-scroll::before{background:#2a0000}
html.night #dev-thumb{background:#8a1a12;border-color:#a8241c}
html.night #dev-scroll.drag #dev-thumb{background:#ff3b2f}
#dev-keys{flex:none;display:flex;gap:6px;margin:10px 4px 0}
#dev-keys button{flex:1;margin:0;height:42px;padding:0;border-radius:10px;font-size:13px;font-weight:700;letter-spacing:.5px;color:#e8eaee;background:linear-gradient(#3b3d44,#202227);border:1px solid #4a4d55;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 3px rgba(0,0,0,.7)}
#dev-keys button.on{color:#ff9f2e}
#dev-low{flex:none;display:flex;flex-direction:column;align-items:center;margin-top:8px}
#dev-menu{width:58px;height:58px;margin:0;padding:0;border-radius:50%;font-size:11px;font-weight:800;letter-spacing:1px;color:#f0f1f3;background:radial-gradient(circle at 50% 35%,#3a3c42,#141518 70%);border:2px solid #4b4e56;box-shadow:0 0 0 4px #0b0b0c,inset 0 1px 0 rgba(255,255,255,.2),0 3px 6px rgba(0,0,0,.8)}
#dev-model{font-size:9.5px;letter-spacing:2.5px;color:#9a9ea8;margin-top:7px;font-weight:700;text-transform:uppercase}
#dev-menu-pop{position:absolute;left:14px;right:14px;bottom:118px;z-index:5;background:linear-gradient(#22242a,#141519);border:1px solid #3a3d45;border-radius:16px;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.8)}
#dev-menu-pop button{margin:4px 0;text-align:left}
/* Mode nuit */
html.night #dev{background:#000}
html.night #dev-dome .ball{background:radial-gradient(circle at 40% 32%,#5a0f0a,#2a0402 70%,#150100);box-shadow:0 0 0 3px #000}
html.night #dev-dome .collar.press .ball{background:radial-gradient(circle at 40% 32%,#ff6a5c,#ff3b2f 55%,#8a1a12);box-shadow:0 0 0 3px #000,0 0 14px rgba(255,59,47,.5)}
html.night #dev-dome .collar,html.night #dev-menu{background:#0a0000;box-shadow:none;border-color:#3a0000;color:#ff3b2f}
html.night #dev-dome .collar::before{background:repeating-conic-gradient(#1a0000 0 4deg,#0a0000 4deg 8deg)}
html.night #dev-body{background:#050000;box-shadow:inset 0 0 0 1px #2a0000}
html.night #dev-body::before,html.night #dev-body::after{background:#120000;box-shadow:none}
html.night #dev-brand{background:none;color:#ff3b2f}
html.night #dev-screen{border-color:#000;outline-color:#2a0000}
html.night #dev-keys button{background:#120000;border-color:#3a0000;color:#ff3b2f;box-shadow:none}
html.night #dev-model{color:#7a1a14}
html.night #dev-menu-pop{background:#0a0000;border-color:#3a0000}

/* Icônes des touches : ⟳ (position / maintenant) et 🔧 (outils) plus grandes */
html body #dev-keys #dk-now,html body #dev-keys #dk-gear{font-size:26px!important;line-height:1!important}
html body #dev-keys #dk-now{font-weight:900!important}
/* Forme Sekonic L-478 : tête de mesure sur un col, grand boîtier, touches dans l'écran (gris ; mode Nuit noir et rouge) */
html:not(.night) body #dev{background:radial-gradient(90% 50% at 50% 0%,#202125,#050506 75%)!important}
html:not(.night) body #dev-dome{height:132px!important;margin-bottom:-8px!important;align-items:flex-start!important;padding-top:2px}
html:not(.night) body #dev-dome .collar{width:112px!important;height:112px!important;transform:none!important;background:radial-gradient(circle at 50% 35%,#6b6e74,#3b3d42 60%,#232428)!important;
  box-shadow:0 4px 10px rgba(0,0,0,.8),inset 0 2px 1px rgba(255,255,255,.35),inset 0 -4px 8px rgba(0,0,0,.7)!important;z-index:2}
html:not(.night) body #dev-dome .collar::before{inset:9px!important;background:radial-gradient(circle,#0b0b0d 0 60%,#1d1e22 100%)!important;box-shadow:inset 0 0 0 1px #000,inset 0 3px 6px rgba(0,0,0,.9)!important}
html:not(.night) body #dev-dome .ball{width:86px!important;height:86px!important}
html:not(.night) body #dev-dome::after{content:'';position:absolute;left:50%;bottom:0;width:78px;height:30px;transform:translateX(-50%);z-index:1;
  background:linear-gradient(90deg,#3b3d42,#6b6e74 45%,#45474c);clip-path:polygon(14% 0,86% 0,100% 100%,0 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
html:not(.night) body #dev-body{border-radius:30px!important;padding:16px 26px 10px 12px!important;background:linear-gradient(100deg,#55585e 0%,#7b7e85 6%,#62656b 14%,#4d5055 60%,#5a5d63 100%)!important;
  box-shadow:0 0 0 2px #2b2d31,inset 0 1px 0 rgba(255,255,255,.35),inset 2px 0 2px rgba(255,255,255,.35),inset -2px 0 4px rgba(0,0,0,.6),0 14px 30px rgba(0,0,0,.8)!important}
html:not(.night) body #dev-body::before,html:not(.night) body #dev-body::after{top:24%!important;height:70px!important;width:6px!important}
html:not(.night) body #dev-brand{padding-top:0!important;margin-bottom:10px!important;font-size:17px!important;letter-spacing:3px!important;
  background:none!important;-webkit-text-fill-color:#1e1f22!important;color:#1e1f22!important;text-shadow:0 1px 0 rgba(255,255,255,.25)}
html:not(.night) body #dev-screen{border-radius:10px 10px 0 0!important;border:5px solid #050506!important;border-bottom:0!important;outline:1px solid #2a2c31!important}
html:not(.night) body #dev-keys{margin:0!important;gap:0!important;border:5px solid #050506;border-top:1px solid #2a2c31;border-radius:0 0 10px 10px;background:#050506;outline:1px solid #2a2c31}
html:not(.night) body #dev-keys button{height:44px!important;border-radius:0!important;background:linear-gradient(#3a3c42,#1c1d21)!important;border:0!important;border-right:1px solid #050506!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important;color:#e8eaee!important}
html:not(.night) body #dev-keys button:first-child{border-radius:0 0 0 6px!important}
html:not(.night) body #dev-keys button:last-child{border-radius:0 0 6px 0!important;border-right:0!important}
html:not(.night) body #dev-low{margin-top:12px!important}
html:not(.night) body #dev-menu{width:64px!important;height:64px!important;background:radial-gradient(circle at 50% 35%,#55585e,#2b2d31 75%)!important;border:2px solid #000!important;color:#e8eaee!important;
  box-shadow:0 0 0 3px #2b2d31,0 0 0 5px rgba(255,255,255,.08),inset 0 2px 2px rgba(255,255,255,.18),0 3px 6px rgba(0,0,0,.7)!important}
html:not(.night) body #dev-model{margin-top:10px!important;font-size:12px!important;letter-spacing:2px!important;color:#232427!important;text-align:center;line-height:1.3}


html.night body #dev-dome{height:132px!important;margin-bottom:-8px!important;align-items:flex-start!important;padding-top:2px}
html.night body #dev-dome .collar{width:112px!important;height:112px!important;transform:none!important}
html.night body #dev-dome .ball{width:86px!important;height:86px!important}
html.night body #dev-dome::after{content:'';position:absolute;left:50%;bottom:0;width:78px;height:30px;transform:translateX(-50%);z-index:1;background:#140000;clip-path:polygon(14% 0,86% 0,100% 100%,0 100%)}
html.night body #dev-body{border-radius:30px!important;padding:16px 26px 10px 12px!important}
html.night body #dev-brand{padding-top:0!important;margin-bottom:10px!important;font-size:17px!important;letter-spacing:3px!important}
html.night body #dev-screen{border-radius:10px 10px 0 0!important;border-bottom:0!important}
html.night body #dev-keys{margin:0!important;gap:0!important;border:5px solid #000;border-top:1px solid #2a0000;border-radius:0 0 10px 10px;background:#000}
html.night body #dev-keys button{height:44px!important;border-radius:0!important;border:0!important;border-right:1px solid #000!important}
html.night body #dev-low{margin-top:12px!important}
html.night body #dev-menu{width:64px!important;height:64px!important}
html.night body #dev-model{margin-top:10px!important;font-size:12px!important;letter-spacing:2px!important;text-align:center;line-height:1.3}
/* Boîtier en plastique gris, grosse boule, éclairage blanc chaud au toucher (mode Nuit : noir et rouge) */
#dev-dome{height:72px;margin-bottom:-20px}
#dev-dome .collar{width:118px;height:118px;transform:translateY(38px)}
#dev-dome .collar::before{inset:7px}
#dev-dome .ball{width:88px;height:88px}
#dev-brand{padding-top:16px}
html:not(.night) #dev{background:radial-gradient(90% 50% at 50% 0%,#2a2b2f,#111214 75%)!important}
html:not(.night) #dev-dome{height:72px!important;margin-bottom:-20px!important}
html:not(.night) #dev-dome .collar{width:118px!important;height:118px!important;transform:translateY(38px)!important; background:radial-gradient(circle at 50% 28%,#7a7d83 0%,#505358 50%,#33353a 100%)!important; box-shadow:0 5px 12px rgba(0,0,0,.6),inset 0 2px 1px rgba(255,255,255,.35),inset 0 -3px 6px rgba(0,0,0,.45)!important}
html:not(.night) #dev-dome .collar::before{inset:7px!important;background:repeating-conic-gradient(#484b50 0 4deg,#303236 4deg 8deg)!important;box-shadow:inset 0 0 0 1px #2a2b2f!important}
html:not(.night) #dev-dome .ball{width:88px!important;height:88px!important;box-shadow:inset 0 -9px 14px rgba(70,66,60,.45),inset 3px 4px 9px rgba(255,255,255,.95),0 0 0 2px #2a2b2f,0 6px 10px rgba(0,0,0,.55)!important}
html:not(.night) #dev-brand{padding-top:16px!important;background:none!important;-webkit-text-fill-color:#1e1f22!important;color:#1e1f22!important;text-shadow:0 1px 0 rgba(255,255,255,.25)}
html:not(.night) #dev-body{background: radial-gradient(circle,rgba(0,0,0,.06) 0 .7px,transparent 1px) 0 0/4px 4px, linear-gradient(165deg,#86898f 0%,#6f7278 25%,#5b5e64 60%,#686b71 100%)!important; box-shadow:inset 0 2px 1px rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.25),inset 2px 0 2px rgba(255,255,255,.2),0 10px 30px rgba(0,0,0,.7)!important}
html:not(.night) #dev-body::before,html:not(.night) #dev-body::after{background:linear-gradient(#64676d,#45474c)!important}
html:not(.night) #dev-screen{border-color:#3a3c41!important;outline-color:#5d6066!important;box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.35)!important}
html:not(.night) #dev-keys button{color:#1f2023!important;background:linear-gradient(#a9acb1,#85888e)!important;border:1px solid #6e7177!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 2px 3px rgba(0,0,0,.4)!important}
html:not(.night) #dev-menu{color:#1f2023!important;background:radial-gradient(circle at 50% 35%,#b7babf,#83868c 75%)!important;border:2px solid #6e7177!important;box-shadow:0 0 0 4px #4b4e53,inset 0 1px 0 rgba(255,255,255,.7),0 3px 6px rgba(0,0,0,.45)!important}
html:not(.night) #dev-model{color:#232427!important}
html:not(.night) #dev-scroll::before{background:linear-gradient(90deg,#4d5056,#6f737b 50%,#4d5056)!important}
html:not(.night) #dev-dome .collar.press .ball{background:radial-gradient(ellipse 22% 14% at 38% 24%,#fff 0 40%,rgba(255,255,255,0) 100%),radial-gradient(circle at 44% 36%,#ffffff 0%,#fffef6 35%,#fff6d8 65%,#f3e3b0 100%)!important; box-shadow:inset 0 -6px 10px rgba(200,170,90,.25),0 0 0 2px #2a2b2f,0 0 14px 4px rgba(255,246,200,.85),0 0 30px 10px rgba(255,236,160,.45)!important}
html:not(.night) #dev-scroll.drag #dev-thumb{background:repeating-linear-gradient(0deg,rgba(255,255,255,0) 0 2px,rgba(255,255,255,.4) 2px 3px),linear-gradient(90deg,#f1e7c6,#ffffff 45%,#fffbea 60%,#efe2b8)!important; border-color:#fff8dc!important;box-shadow:0 0 0 1px #000,0 0 10px 3px rgba(255,246,200,.85),0 0 22px 6px rgba(255,236,160,.4)!important}

/* Tête de mesure plus compacte (plus de place pour l'écran) */
html:not(.zz) body #dev-dome{height:110px!important;margin-bottom:-6px!important}
html:not(.zz) body #dev-dome .collar{width:96px!important;height:96px!important}
html:not(.zz) body #dev-dome .collar::before{inset:8px!important}
html:not(.zz) body #dev-dome .ball{width:74px!important;height:74px!important}
html:not(.zz) body #dev-dome::after{width:66px!important;height:20px!important}
html:not(.zz) body #dev-body{padding-top:10px!important;padding-bottom:6px!important}
html:not(.zz) body #dev-brand{margin-bottom:6px!important;font-size:15px!important}
html:not(.zz) body #dev-keys button{height:42px!important}
/* LUMIÈRE, MENU et le nom du modèle centrés sous la tête de mesure (le rail du curseur décale le contenu à droite) */
html:not(.zz) body #dev-brand,html:not(.zz) body #dev-low{margin-right:-14px!important}
html:not(.zz) body #dev-brand{padding-left:3px!important}html:not(.zz) body #dev-low{margin-top:8px!important}html:not(.zz) body #dev-menu{width:54px!important;height:54px!important;font-size:10px!important}html:not(.zz) body #dev-model{margin-top:5px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:92%;margin-left:auto;margin-right:auto}html:not(.zz) body #dev-model{padding-left:2px}
/* Aide pour la tête de mesure : inscription sur le col, pulsation les premières fois, bulle une seule fois */
html:not(.zz) body #dev-dome::after{content:attr(data-lbl)!important;width:84px!important;height:20px!important;font:700 8px/21px system-ui,-apple-system,sans-serif;letter-spacing:2px;color:#d9dbe0;text-align:center;text-shadow:0 1px 0 rgba(0,0,0,.6)}
html.night body #dev-dome::after{color:#7a1a14!important;text-shadow:none}
html:not(.night) #dev-dome.pulse::before{content:'';position:absolute;left:50%;top:50px;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;z-index:3;pointer-events:none;
  background:radial-gradient(circle,rgba(255,250,225,.95) 0 26%,rgba(255,240,180,.55) 34%,rgba(255,230,150,0) 62%);opacity:0;animation:headGlow 3s ease-in-out infinite;mix-blend-mode:screen}
@keyframes headGlow{0%,60%,100%{opacity:0}80%{opacity:1}}
#coach{position:absolute;z-index:20;left:50%;transform:translateX(-50%);width:250px;max-width:84vw;background:linear-gradient(#2b2e35,#1b1d22);border:1px solid #ffd27a;border-radius:14px;padding:10px 12px;color:#f2f3f5;font-size:13.5px;line-height:1.35;box-shadow:0 8px 24px rgba(0,0,0,.7),0 0 0 3px rgba(255,210,122,.15);text-align:center}
#coach::before{content:'';position:absolute;top:-8px;left:50%;width:14px;height:14px;transform:translateX(-50%) rotate(45deg);background:#2b2e35;border-left:1px solid #ffd27a;border-top:1px solid #ffd27a}
#coach b{color:#ffd27a}
#coach button{margin:8px auto 0;display:block;width:auto;padding:6px 18px;font-size:13px;border-radius:10px;background:linear-gradient(#ffb04d,#ff8f1a);border-color:#ffb766;color:#1b1003}
html.night #coach{background:#0a0000;border-color:#5a0000;color:#ff3b2f;box-shadow:none}html.night #coach::before{background:#0a0000;border-color:#5a0000}html.night #coach b{color:#ff3b2f}
html.night #coach button{background:#2a0000;border-color:#5a0000;color:#ff3b2f}
</style>`);

  // Construire le boîtier et y ranger l'app (les fenêtres plein écran restent dehors)
  const dev = document.createElement('div'); dev.id = 'dev';
  dev.innerHTML = `<div id="dev-dome"><div class="collar" role="button" aria-label="Mesurer la lumière avec le Sony"><div class="ball"></div></div></div>
    <div id="dev-body">
      <div id="dev-brand">LUMIÈRE</div>
      <div id="dev-screen"></div>
      <div id="dev-scroll" aria-hidden="true"><div id="dev-thumb"></div></div>
      <div id="dev-keys"><button id="dk-ar" aria-label="Réalité augmentée">🔭 RA</button><button id="dk-now" aria-label="Maintenant et position">⟳</button><button id="dk-gear" aria-label="Mon matériel">🔧</button></div>
      <div id="dev-low"><button id="dev-menu">MENU</button><div id="dev-model"></div></div>
    </div>`;
  const screenEl = dev.querySelector('#dev-screen');
  // Curseur de défilement à droite de l'écran (iOS cache la barre de défilement)
  (function () {
    const tr = dev.querySelector('#dev-scroll'), th = dev.querySelector('#dev-thumb');
    let drag = null;
    function upd() {
      const sh = screenEl.scrollHeight, ch = screenEl.clientHeight;
      tr.style.top = screenEl.offsetTop + 'px'; tr.style.height = screenEl.offsetHeight + 'px';
      if (sh <= ch + 4) { tr.hidden = true; return; }
      tr.hidden = false;
      const H = screenEl.offsetHeight, tH = Math.max(34, H * ch / sh);
      th.style.height = tH + 'px';
      th.style.top = ((H - tH) * screenEl.scrollTop / (sh - ch)) + 'px';
    }
    function go(y) {
      const r = tr.getBoundingClientRect(), tH = th.offsetHeight;
      const k = Math.min(1, Math.max(0, (y - r.top - tH / 2) / (r.height - tH)));
      screenEl.scrollTop = k * (screenEl.scrollHeight - screenEl.clientHeight);
    }
    tr.addEventListener('pointerdown', e => { e.preventDefault(); drag = e.pointerId; tr.setPointerCapture(e.pointerId); tr.classList.add('drag'); go(e.clientY); });
    tr.addEventListener('pointermove', e => { if (drag === e.pointerId) go(e.clientY); });
    const end = e => { if (drag === e.pointerId) { drag = null; tr.classList.remove('drag'); } };
    tr.addEventListener('pointerup', end); tr.addEventListener('pointercancel', end);
    screenEl.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    if (window.ResizeObserver) new ResizeObserver(upd).observe(screenEl);
    new MutationObserver(() => requestAnimationFrame(upd)).observe(screenEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'style'] });
    setInterval(upd, 1500); setTimeout(upd, 300);
  })();
  const kids = [...document.body.children];
  document.body.insertBefore(dev, document.body.firstChild);
  kids.forEach(el => {
    if (el === dev || /^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(el.nodeName)) return;
    const pos = getComputedStyle(el).position;
    if (pos === 'fixed' || el.classList.contains('sheet') || el.id === 'ar' || el.id === 'stick' || el.id === 'pop') return;
    screenEl.appendChild(el);
  });
  $('dev-model').innerHTML = 'Lumière Pro · ' + esc((BODY.short || CAM).replace(/^Sony\s+/i, ''));

  // Le défilement se fait dans l'écran
  const _scrollTo = window.scrollTo.bind(window);
  window.scrollTo = function (a, b) {
    if (typeof a === 'object') screenEl.scrollTo(a); else screenEl.scrollTo(a || 0, b || 0);
  };
  screenEl.addEventListener('scroll', () => { if (typeof refreshStick === 'function') refreshStick(); }, { passive: true });
  // Le bandeau « résultat » se cale sous les onglets de l'écran
  const setH = () => { const tb = $('topbar'); if (tb) document.documentElement.style.setProperty('--topH', Math.round(tb.getBoundingClientRect().bottom) + 'px'); };
  setH(); addEventListener('resize', setH); setTimeout(setH, 400); setInterval(setH, 2000);
  document.head.insertAdjacentHTML('beforeend', `<style>#stick{top:calc(var(--topH,160px) + 4px)!important;left:max(22px,calc(50% - 213px))!important;right:max(22px,calc(50% - 213px))!important}</style>`);

  // Dôme : comme sur un posemètre, on mesure la lumière (avec le Sony)
  { // le dôme s'allume en orange quand on le touche (rouge en mode nuit), comme le curseur
    const col = dev.querySelector('.collar'); let t0 = 0, tm;
    col.addEventListener('pointerdown', () => { clearTimeout(tm); t0 = Date.now(); col.classList.add('press'); });
    const off = () => { tm = setTimeout(() => col.classList.remove('press'), Math.max(0, 350 - (Date.now() - t0))); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => col.addEventListener(ev, off));
  }
  dev.querySelector('.collar').addEventListener('click', () => { const c = dev.querySelector('.collar'); c.classList.add('press'); setTimeout(() => c.classList.remove('press'), 350); showTab('expo'); openMeter('expo'); });
  // Rendre la tête de mesure évidente : inscription, pulsation (3 ouvertures max, tant qu'elle n'a jamais été touchée), bulle une seule fois
  {
    const dome = dev.querySelector('#dev-dome');
    dome.setAttribute('data-lbl', (window.LANG === 'en') ? 'METER' : 'MESURE');
    const used = store.get('headUsed', false), n = store.get('headPulse', 0);
    if (!used && n < 3) { dome.classList.add('pulse'); store.set('headPulse', n + 1); }
    const placeCoach = () => { const c = document.getElementById('coach'), br = dev.querySelector('#dev-brand'); if (c && br) c.style.top = (br.getBoundingClientRect().bottom + 12) + 'px'; };
    const closeCoach = () => { const c = document.getElementById('coach'); if (c) c.remove(); store.set('headTipSeen', true); };
    if (!store.get('headTipSeen', false) && !document.getElementById('welcome')) {
      setTimeout(() => {
        if (document.getElementById('welcome') || document.getElementById('coach')) return;
        dev.insertAdjacentHTML('beforeend', '<div id="coach">☝️ Touche la <b>boule</b> pour mesurer la lumière avec ton appareil.<button>Compris</button></div>');
        placeCoach(); document.querySelector('#coach button').addEventListener('click', e => { e.stopPropagation(); closeCoach(); });
        setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!e.target.closest('#coach')) { closeCoach(); document.removeEventListener('pointerdown', off); } }), 50);
      }, 900);
      addEventListener('resize', placeCoach);
    }
    dev.querySelector('.collar').addEventListener('click', () => { store.set('headUsed', true); dome.classList.remove('pulse'); closeCoach(); });
  }
  // Touches de fonction
  $('dk-ar').addEventListener('click', () => openAR({ time: when || null }));
  $('dk-now').addEventListener('click', () => {
    if (when) $('btn-now').click();
    if (typeof requestLocation === 'function') requestLocation();
    pop('Calculs remis à <b>maintenant</b>, position GPS actualisée.');
  });
  $('dk-gear').addEventListener('click', () => showTab('gear'));
  // MENU : accès rapide
  $('dev-menu').addEventListener('click', e => {
    e.stopPropagation();
    const old = $('dev-menu-pop'); if (old) { old.remove(); return; }
    $('dev-body').insertAdjacentHTML('beforeend', `<div id="dev-menu-pop">
      <button data-go="meter">📷 Mesurer la lumière avec le Sony</button>
      <button data-go="ar">🔭 Réalité augmentée</button>
      <button data-go="level">📐 Niveau</button>
      <button data-go="log">📓 Carnet</button>
      <button data-go="help">📘 Aide-mémoire Sony</button>
      <button data-go="gear">🔧 Mon matériel et langue</button>
      <button data-go="about">ℹ️ À propos de Lumière</button>
      <p class="small mut" style="text-align:center;margin:6px 0 2px">Version 75</p></div>`);
    $('dev-menu-pop').addEventListener('click', ev => {
      const b = ev.target.closest('[data-go]'); if (!b) return;
      $('dev-menu-pop').remove();
      const g = b.dataset.go;
      if (g === 'meter') { showTab('expo'); openMeter('expo'); }
      else if (g === 'ar') openAR({ time: when || null });
      else if (g === 'level') showTab('level');
      else if (g === 'gear') showTab('gear');
      else if (g === 'about') { if (window.openAbout) window.openAbout(); }
      else { showTab('tools'); const d = $(g === 'log' ? 'tool-log' : 'tool-help'); document.querySelectorAll('#tab-tools details.tool').forEach(x => { x.open = x === d; }); setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
    });
  });
  document.addEventListener('click', e => { const p = $('dev-menu-pop'); if (p && !e.target.closest('#dev-menu-pop')) p.remove(); });
})();

