/**
 * =====================================================================
 * 教室聯絡簿 - 互動抽獎外掛系統 (lotto-plugins.js) 終極 50 款典藏版 v2.0
 * 優化內容：
 * 1. 保留原有 40 款特色玩法，並新增 10 款全新高互動遊戲（共 50 款）
 * 2. 新增輕量「彩帶灑花粒子特效」與「清脆點擊/得獎音效」
 * 3. 全面強化防連點保護與動畫流暢度
 * =====================================================================
 */
(function () {
  if (window.__LOTTO_PLUGINS_LOADED__) return;
  window.__LOTTO_PLUGINS_LOADED__ = true;

  window.LOTTO_PLUGINS = window.LOTTO_PLUGINS || [];

  // 1. 輕量音效引擎 (Web Audio API，免外部音檔)
  const playTone = (freq = 520, dur = 0.09, type = 'sine', vol = 0.08) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = window.__lpAudioCtx || (window.__lpAudioCtx = new AC());
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  };
  const playWin = (pts) => {
    const seq = pts >= 3 ? [523, 659, 784, 1046] : (pts === 2 ? [523, 659, 784] : [440, 554]);
    seq.forEach((f, i) => setTimeout(() => playTone(f, 0.14, 'triangle', 0.1), i * 85));
  };

  // 2. 注入統一 CSS 樣式
  if (!document.getElementById('lotto-unified-plugins-style')) {
    const st = document.createElement('style');
    st.id = 'lotto-unified-plugins-style';
    st.textContent = `
      @keyframes lpPop { 0%{transform:scale(.5);opacity:0} 70%{transform:scale(1.12)} 100%{transform:scale(1);opacity:1} }
      @keyframes lpShake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-10deg)} 75%{transform:rotate(10deg)} }
      @keyframes lpWobble { 0%,100%{transform:rotate(0) scale(1.04)} 25%{transform:rotate(-12deg) scale(1.1)} 50%{transform:rotate(12deg) scale(1.1)} 75%{transform:rotate(-8deg) scale(1.06)} }
      @keyframes lpCapsuleDrop { 0%{transform:translateY(-28px) scale(.4);opacity:0} 60%{transform:translateY(5px) scale(1.15);opacity:1} 100%{transform:translateY(0) scale(1);opacity:1} }
      @keyframes lpDiceRoll { 0%{transform:rotate(0) scale(1)} 25%{transform:rotate(90deg) scale(1.18)} 50%{transform:rotate(180deg) scale(.92)} 75%{transform:rotate(270deg) scale(1.18)} 100%{transform:rotate(360deg) scale(1)} }
      @keyframes lpSwayX { 0%,100%{left:14%} 50%{left:72%} }
      @keyframes lpFlame { 0%,100%{transform:scale(1) rotate(-4deg)} 50%{transform:scale(1.15) rotate(5deg)} }
      @keyframes lpFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
      @keyframes lpConfetti { 0%{transform:translate(0,0) rotate(0);opacity:1} 100%{transform:translate(var(--dx),var(--dy)) rotate(360deg);opacity:0} }

      .lp-stage { position:relative; max-width:360px; margin:8px auto 12px; padding:12px; border:3px solid #3E3A39; border-radius:18px; box-shadow:4px 4px 0 #3E3A39; overflow:hidden; user-select:none; }
      .lp-final-banner { position:relative; margin:10px auto 6px; padding:8px 22px; display:inline-flex; align-items:center; gap:8px; background:#FFF3C4; border:3.5px solid #D9453D; border-radius:999px; box-shadow:4px 4px 0 #3E3A39; font-size:26px; font-weight:800; color:#D9453D; animation:lpPop .38s cubic-bezier(.3,1.5,.5,1); }
      .lp-confetti-wrap { position:relative; width:100%; height:0; pointer-events:none; overflow:visible; }
      .lp-dot { position:absolute; left:50%; top:-20px; width:9px; height:9px; border-radius:2px; animation:lpConfetti .95s ease-out forwards; }
      .lp-tap-big { font-size:62px; line-height:1.1; cursor:pointer; display:inline-block; transition:transform .12s cubic-bezier(.3,1.6,.5,1); user-select:none; }
      .lp-tap-big:active { transform:scale(.88); }
      .lp-prog-bar { width:80%; height:16px; margin:10px auto 0; border:2.5px solid #3E3A39; border-radius:999px; background:#FFF; overflow:hidden; }
      .lp-prog-fill { height:100%; width:0%; background:linear-gradient(90deg,#F6D27A,#D9453D); transition:width .18s; }

      .poke-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:310px;margin:8px auto 14px;padding:12px;background:#F2A497;border:3px solid #3E3A39;border-radius:20px;box-shadow:4px 4px 0 #3E3A39}
      .poke-cell{aspect-ratio:1/1;border:3px solid #3E3A39;border-radius:14px;background:radial-gradient(circle,#FFFDF5 60%,#F6D27A 100%);box-shadow:2px 2px 0 #3E3A39;font-size:28px;font-weight:700;display:grid;place-items:center;transition:transform .12s;cursor:pointer}
      .poke-cell.poked{background:#3E3A39;color:#F6D27A;border-style:dashed;border-color:#D9453D;font-size:22px;animation:lpPop .38s}
      .poke-cell.dim{opacity:.45}

      .gacha-machine{width:220px;margin:6px auto 12px;display:flex;flex-direction:column;align-items:center}
      .gacha-globe{width:154px;height:132px;border:3px solid #3E3A39;border-radius:70px 70px 28px 28px;background:radial-gradient(circle at 30% 25%,#FFF,#EBF6FC);box-shadow:4px 4px 0 #3E3A39;position:relative;overflow:hidden}
      .gacha-globe.shake{animation:lpShake .65s ease-in-out}
      .gacha-mini{position:absolute;width:34px;height:34px;border-radius:50%;border:2.5px solid #3E3A39}
      .gacha-base{width:170px;height:78px;margin-top:-6px;background:#F2A497;border:3px solid #3E3A39;border-radius:16px;box-shadow:4px 4px 0 #3E3A39;display:flex;align-items:center;justify-content:space-around;padding:0 12px}
      .gacha-knob{width:46px;height:46px;border-radius:50%;background:#F6D27A;border:3px solid #3E3A39;box-shadow:2px 2px 0 #3E3A39;font-weight:700;font-size:14px;display:grid;place-items:center;transition:transform .4s;cursor:pointer}
      .gacha-knob.turned{transform:rotate(180deg)}
      .gacha-exit{width:56px;height:52px;background:#3E3A39;border-radius:12px;display:grid;place-items:center}
      .gacha-cap{width:46px;height:46px;border-radius:50%;border:2.5px solid #3E3A39;background:linear-gradient(135deg,#F6D27A 50%,#A8D3E6 50%);font-weight:700;font-size:18px;color:#D9453D;display:grid;place-items:center;animation:lpCapsuleDrop .45s ease-out}

      .ladder-box{max-width:340px;margin:8px auto 12px;padding:12px;background:#FFF7E6;border:3px solid #3E3A39;border-radius:18px;box-shadow:4px 4px 0 #3E3A39}
      .ladder-top,.ladder-bot{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .ladder-start{padding:6px;border:2.5px solid #3E3A39;border-radius:12px;background:#A8D3E6;font-weight:700;font-size:17px;cursor:pointer}
      .ladder-start.on{background:#F6D27A;border-color:#D9453D;transform:scale(1.06)}
      .ladder-svg{width:100%;height:110px;display:block}
      .ladder-end{padding:6px;border:2.5px solid #3E3A39;border-radius:12px;background:#FFFEFA;font-weight:700;font-size:19px}
      .ladder-end.win{background:#FFF3C4;border-color:#D9453D;color:#D9453D;animation:lpPop .35s}

      .bottle-stage{background:#FDEBE6;padding:14px 10px}
      .bottle-row{display:flex;justify-content:center;gap:14px;margin-bottom:14px;min-height:74px;align-items:flex-end}
      .milk-bottle{width:46px;height:66px;border:3px solid #3E3A39;border-radius:14px 14px 8px 8px;background:#FFFEFA;box-shadow:2px 2px 0 #3E3A39;display:grid;place-items:center;font-weight:700;font-size:18px;transition:transform .45s ease-out,opacity .45s}
      .milk-bottle.fall-l{transform:translate(-18px,10px) rotate(-75deg);opacity:.45;background:#F6D27A}
      .milk-bottle.fall-r{transform:translate(18px,10px) rotate(75deg);opacity:.45;background:#F6D27A}

      .bowl-lane{height:185px;background:#FFF3D1;display:flex;flex-direction:column;justify-content:space-between;align-items:center}
      .bowl-pins{display:flex;gap:12px;margin-top:6px}
      .bpin{width:28px;height:48px;background:#FFF;border:2.5px solid #3E3A39;border-radius:12px 12px 8px 8px;position:relative;transition:transform .4s ease-out,opacity .4s}
      .bpin::after{content:'';position:absolute;top:12px;left:0;right:0;height:5px;background:#D9453D}
      .bpin.knock-l{transform:translate(-14px,-10px) rotate(-82deg);opacity:.38}
      .bpin.knock-r{transform:translate(14px,-10px) rotate(82deg);opacity:.38}
      .bowl-ball{width:46px;height:46px;border-radius:50%;background:#14456A;border:3px solid #3E3A39;color:#FFF;display:grid;place-items:center;font-size:20px;transition:transform .55s ease-in}

      .dice-stage{height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;margin:8px auto 12px}
      .dice-cube{width:92px;height:92px;background:#FFFEFA;border:4px solid #3E3A39;border-radius:20px;box-shadow:5px 5px 0 #3E3A39;display:grid;place-items:center;font-size:44px;font-weight:700;color:#D9453D}
      .dice-cube.rolling{animation:lpDiceRoll .65s linear infinite}

      .horse-track{background:#E9F4E0;padding:10px 12px}
      .horse-lane{position:relative;height:44px;border-bottom:2px dashed rgba(62,58,57,.35);display:flex;align-items:center}
      .horse-lane:last-child{border-bottom:0}
      .horse-finish{position:absolute;right:26px;top:2px;bottom:2px;width:6px;background:repeating-linear-gradient(0deg,#3E3A39 0 6px,#FFF 6px 12px)}
      .horse-runner{position:absolute;left:6px;font-size:28px;transition:left 1.1s cubic-bezier(.25,.8,.35,1);transform:scaleX(-1)}
      .horse-btns{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:0 auto}

      .balloon-stage{height:185px;background:#EBF6FC;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px}
      .big-balloon{width:54px;height:64px;background:#F2A497;border:3px solid #3E3A39;border-radius:50% 50% 48% 48% / 55% 55% 45% 45%;display:grid;place-items:center;font-weight:700;font-size:20px;box-shadow:inset -6px -6px 0 rgba(62,58,57,.12);transition:transform .2s cubic-bezier(.3,1.6,.5,1);margin-bottom:18px}
      .big-balloon.boom{background:#FFF3C4;border-style:dashed;border-color:#D9453D;color:#D9453D;font-size:24px;transform:scale(1.45)!important;animation:lpPop .35s}

      .catch-stage{height:185px;background:#14456A}
      .fall-star{position:absolute;top:12px;left:50%;transform:translateX(-50%);font-size:34px;transition:top .5s ease-in,left .5s ease-in,transform .5s}
      .catch-basket{position:absolute;bottom:14px;left:14%;width:82px;height:42px;background:#F6D27A;border:3px solid #3E3A39;border-radius:8px 8px 22px 22px;display:grid;place-items:center;font-weight:700;font-size:16px;animation:lpSwayX 2.1s ease-in-out infinite}
      .catch-basket.paused{animation-play-state:paused;background:#FFF3C4;color:#D9453D;font-size:19px}

      .lp-chests{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:390px;margin:12px auto 14px}
      .lp-chest-btn{border:3px solid #3E3A39;border-radius:18px;background:#FFF7E6;box-shadow:4px 4px 0 #3E3A39;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .14s,background .2s;cursor:pointer}
      .lp-chest-btn.opened{background:#FFFDF5;border-color:#D9453D;transform:scale(1.06)}
      .lp-chest-btn.dim{opacity:.5;background:#EFECE6}

      .lp-mole-stage{max-width:370px;margin:10px auto 14px;padding:14px 12px;background:#E9F4E0;border:3px solid #3E3A39;border-radius:20px;box-shadow:4px 4px 0 #3E3A39;display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
      .lp-hole-btn{position:relative;height:84px;border:3px solid #3E3A39;border-radius:18px;background:#B9DAA5;box-shadow:3px 3px 0 #3E3A39;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:6px;cursor:pointer}
      .lp-hole-pit{width:78%;height:22px;background:#5A4636;border:2.5px solid #3E3A39;border-radius:50%}
      .lp-mole-critter{position:absolute;bottom:14px;font-size:38px;line-height:1;transition:transform .18s cubic-bezier(.3,1.5,.5,1);transform:translateY(46px)}
      .lp-hole-btn.up .lp-mole-critter{transform:translateY(0)}
      .lp-hole-btn.bonked{background:#FFF3C4;border-color:#D9453D}
      .lp-hole-btn.dim{opacity:.5}
      .lp-mole-pts{position:absolute;top:6px;right:8px;background:#F6D27A;border:2px solid #3E3A39;border-radius:10px;padding:1px 7px;font-size:17px;font-weight:700;color:#D9453D}

      .lp-claw-box{height:195px;background:linear-gradient(180deg,#EBF6FC 0%,#FFFDF8 72%,#F2A497 72%,#F2A497 100%)}
      .lp-claw-rail{position:absolute;top:14px;left:10px;right:10px;height:8px;background:#F6D27A;border:2.5px solid #3E3A39;border-radius:999px}
      .lp-claw-rig{position:absolute;top:18px;left:14%;width:44px;display:flex;flex-direction:column;align-items:center;animation:lpSwayX 2.2s ease-in-out infinite}
      .lp-claw-rig.paused{animation-play-state:paused}
      .lp-claw-cable{width:6px;height:24px;background:#3E3A39;transition:height .5s ease-in-out}
      .lp-claw-prize{margin-top:-4px;width:44px;height:44px;border-radius:50%;border:3px solid #3E3A39;background:#F6D27A;box-shadow:2px 2px 0 #3E3A39;display:grid;place-items:center;font-size:18px;font-weight:700;color:#D9453D;animation:lpPop .35s ease-out}

      .hoop-stage{height:195px;background:#FFF7E6}
      .hoop-rig{position:absolute;top:16px;left:14%;width:68px;display:flex;flex-direction:column;align-items:center;animation:lpSwayX 2.1s ease-in-out infinite}
      .hoop-rig.paused{animation-play-state:paused}
      .hoop-board{width:64px;height:40px;background:#FFF;border:3px solid #3E3A39;border-radius:8px;display:grid;place-items:center}
      .hoop-sq{width:28px;height:18px;border:2.5px solid #D9453D}
      .hoop-rim{width:46px;height:8px;background:#D9453D;border:2px solid #3E3A39;border-radius:4px;margin-top:-4px;z-index:2}
      .hoop-net{width:38px;height:22px;border:2.5px dashed #3E3A39;border-top:0;border-radius:0 0 10px 10px;background:rgba(255,255,255,.6)}
      .bball{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:34px;transition:all .55s cubic-bezier(.25,.9,.35,1)}

      .fish-pond{height:185px;background:linear-gradient(180deg,#EBF6FC 0 42%,#A8D3E6 42% 100%)}
      .fish-bobber{position:absolute;top:64px;left:50%;transform:translateX(-50%);font-size:28px;transition:top .25s}
      .fish-bobber.bite{top:78px;animation:lpShake .3s infinite}
      .fish-catch{position:absolute;top:36px;left:50%;transform:translateX(-50%);font-size:44px;animation:lpPop .4s}

      .arch-stage{height:185px;background:#E9F4E0;display:flex;align-items:center;justify-content:center}
      .arch-target{width:128px;height:128px;border-radius:50%;border:3px solid #3E3A39;background:radial-gradient(circle,#D9453D 0 22%,#F6D27A 22% 48%,#A8D3E6 48% 74%,#FFF 74% 100%);box-shadow:4px 4px 0 #3E3A39;position:relative;animation:lpFloat 1.6s ease-in-out infinite}
      .arch-target.paused{animation-play-state:paused}
      .arch-arrow{position:absolute;font-size:32px;transition:all .35s ease-out}

      .hammer-stage{height:190px;background:#FDEBE6;display:flex;align-items:flex-end;justify-content:center;gap:24px;padding-bottom:16px}
      .tower-bar{width:34px;height:132px;background:#FFF;border:3px solid #3E3A39;border-radius:17px;position:relative;overflow:hidden;display:flex;align-items:flex-end}
      .tower-fill{width:100%;height:12%;background:linear-gradient(0deg,#F6D27A,#D9453D);transition:height .6s cubic-bezier(.2,1.2,.4,1)}
      .tower-bell{position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-size:26px}

      .frog-pond{height:180px;background:#A8D3E6}
      .lily-pad{position:absolute;width:64px;height:28px;background:#B9DAA5;border:3px solid #3E3A39;border-radius:50%}
      .frog-char{position:absolute;font-size:32px;transition:all .3s cubic-bezier(.3,1.5,.5,1);z-index:2}

      .ufo-stage{height:185px;background:linear-gradient(180deg,#14456A 0 74%,#B9DAA5 74% 100%)}
      .ufo-ship{position:absolute;top:16px;left:14%;font-size:40px;animation:lpSwayX 2.2s ease-in-out infinite;z-index:3}
      .ufo-ship.paused{animation-play-state:paused}
      .ufo-beam{position:absolute;top:48px;width:54px;height:0;background:linear-gradient(180deg,rgba(246,210,122,.75),rgba(246,210,122,.15));clip-path:polygon(25% 0,75% 0,100% 100%,0 100%);transition:height .35s;z-index:2}
      .ufo-cow{position:absolute;bottom:18px;font-size:32px;transition:bottom .5s ease-in,transform .5s}

      .potion-stage{height:185px;background:#F3E8FF;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px}
      .potion-ing{display:flex;gap:12px}
      .ing-btn{padding:6px 12px;border:2.5px solid #3E3A39;border-radius:12px;background:#FFF;font-size:20px;box-shadow:2px 2px 0 #3E3A39;cursor:pointer}
      .ing-btn:disabled{opacity:.4}
      .cauldron{width:110px;height:74px;background:#3E3A39;border-radius:16px 16px 46px 46px;color:#F6D27A;display:grid;place-items:center;font-size:22px;font-weight:700}

      .diver-sea{height:185px;background:linear-gradient(180deg,#7CC4E4 0 50%,#14456A 50% 100%)}
      .diver-char{position:absolute;top:16px;left:38px;font-size:34px;transition:all .7s ease-in-out;z-index:2}
      .diver-pearl{position:absolute;bottom:20px;right:42px;padding:4px 12px;background:#FFFDF5;border:3px solid #3E3A39;border-radius:999px;font-size:22px;font-weight:700}

      .cookie-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:360px;margin:12px auto 14px}
      .cookie-btn{padding:14px 6px;border:3px solid #3E3A39;border-radius:18px;background:#FFF7E6;box-shadow:4px 4px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .15s;cursor:pointer}
      .cookie-btn.open{background:#FFF3C4;border-color:#D9453D;transform:scale(1.06)}
      .cookie-btn.dim{opacity:.5}

      .pinball-box{height:190px;background:#FFF7E6}
      .pb-ball{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:26px;height:26px;border-radius:50%;background:#D9453D;border:2.5px solid #3E3A39;transition:all .26s ease-in-out;z-index:2}
      .pb-slots{position:absolute;bottom:10px;left:12px;right:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      .pb-slot{padding:5px;border:2.5px solid #3E3A39;border-radius:10px;background:#FFFEFA;font-weight:700;font-size:17px}
      .pb-slot.win{background:#F6D27A;border-color:#D9453D;color:#D9453D;animation:lpPop .35s}

      .plant-stage{height:185px;background:#E9F4E0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px}
      .plant-bud{font-size:34px;margin-bottom:-4px;transition:transform .28s cubic-bezier(.3,1.6,.5,1)}
      .plant-pot{width:96px;height:52px;background:#D97B54;border:3px solid #3E3A39;border-radius:8px 8px 22px 22px;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-weight:700;color:#FFFDF5;font-size:16px}

      .cupcake-stage{height:185px;background:#FFF3D1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
      .cupcake-top{min-height:38px;font-size:32px;animation:lpPop .3s}
      .cupcake-base{width:110px;height:66px;background:#F2A497;border:3px solid #3E3A39;border-radius:14px 14px 26px 26px;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-weight:700;font-size:18px;color:#FFFDF5}

      .dino-map{height:180px;background:#F5E6CC}
      .dino-step{position:absolute;font-size:26px;opacity:.3;transition:opacity .25s,transform .25s}
      .dino-step.lit{opacity:1;transform:scale(1.2)}
      .dino-nest{position:absolute;right:20px;top:24px;padding:6px 12px;background:#B9DAA5;border:3px solid #3E3A39;border-radius:14px;font-weight:700;font-size:18px}

      .ferris-stage{height:195px;background:#EBF6FC;display:flex;align-items:center;justify-content:center}
      .ferris-wheel{position:relative;width:144px;height:144px;border-radius:50%;border:4px solid #3E3A39;background:rgba(255,255,255,.65);transition:transform 1.4s cubic-bezier(.15,.85,.25,1)}
      .ferris-car{position:absolute;width:34px;height:34px;border-radius:50%;border:2.5px solid #3E3A39;display:grid;place-items:center;font-size:16px;font-weight:700}
      .ferris-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);padding:4px 12px;background:#FFF3C4;border:3px solid #3E3A39;border-radius:999px;font-weight:700;font-size:18px;color:#D9453D;z-index:2}

      .scratch-stage{height:150px;background:#FFF3C4;display:flex;align-items:center;justify-content:center;position:relative}
      .scratch-cover{position:absolute;inset:12px;border-radius:14px;background:repeating-linear-gradient(45deg,#B8C2CC,#B8C2CC 10px,#CBD5E0 10px,#CBD5E0 20px);border:3px solid #3E3A39;display:grid;place-items:center;font-size:20px;font-weight:800;color:#3E3A39;cursor:pointer;transition:opacity .35s}
      .cups-row{display:flex;justify-content:center;gap:24px;margin:20px auto;position:relative;height:90px}
      .magic-cup{width:64px;height:74px;border:3px solid #3E3A39;border-radius:14px 14px 30px 30px;background:#F2A497;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-size:26px;font-weight:700;transition:transform .35s;cursor:pointer}
      .rocket-stage{height:185px;background:linear-gradient(180deg,#14456A 0%,#2B6CB0 70%,#E9F4E0 70%,#E9F4E0 100%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:10px}
      .rocket-ship{font-size:42px;transition:transform .9s cubic-bezier(.3,.1,.2,1)}

      /* v2.0 新增 10 款遊戲樣式 */
      .spin-wheel-wrap{position:relative;width:154px;height:154px;margin:6px auto 12px}
      .spin-wheel{width:100%;height:100%;border-radius:50%;border:4px solid #3E3A39;background:conic-gradient(#F6D27A 0 60deg,#F2A497 60deg 120deg,#A8D3E6 120deg 180deg,#B9DAA5 180deg 240deg,#D7C4F2 240deg 300deg,#F7B7D2 300deg 360deg);transition:transform 1.5s cubic-bezier(.1,.85,.2,1);box-shadow:4px 4px 0 #3E3A39}
      .spin-pointer{position:absolute;top:-12px;left:50%;transform:translateX(-50%);font-size:24px;z-index:3}
    `;
    document.head.appendChild(st);
  }

  const setMsg = (txt) => { const el = document.getElementById('lottoMsg'); if (el) el.textContent = txt; };
  const spawnConfetti = (container) => {
    const colors = ['#D9453D','#F6D27A','#A8D3E6','#B9DAA5','#F2A497','#D7C4F2'];
    const wrap = document.createElement('div'); wrap.className = 'lp-confetti-wrap';
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('div'); d.className = 'lp-dot';
      const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.4;
      const dist = 60 + Math.random() * 80;
      d.style.background = colors[i % colors.length];
      d.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      d.style.setProperty('--dy', `${Math.sin(ang) * dist - 20}px`);
      wrap.appendChild(d);
    }
    container.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1100);
  };
  const showScoreBanner = (container, pts, label = '恭喜獲得') => {
    if (!container || container.querySelector('.lp-final-banner')) return;
    playWin(pts);
    container.insertAdjacentHTML('beforeend', `<div style="text-align:center"><div class="lp-final-banner">🎉 ${label} +${pts} 分！</div></div>`);
    spawnConfetti(container);
  };

  /* 1. 懷舊童玩戳戳樂 */
  window.LOTTO_PLUGINS.push({
    title: '🧧 懷舊童玩戳戳樂', hint: '選一個喜歡的格子用力戳下去吧！',
    render(c, fn) {
      let busy = false; const covers = ['⭐','🍀','🎈','🎁','🌈','🍎','🚀','🐱','👑'];
      c.innerHTML = `<div class="poke-grid">${covers.map((ic,i)=>`<button type="button" class="poke-cell" data-p="${i}">${ic}</button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev => {
        const b = ev.target.closest('[data-p]'); if (!b || busy) return; busy = true; playTone(600, 0.08);
        const all = [...c.querySelectorAll('.poke-cell')]; all.forEach(x=>x.disabled=true);
        b.classList.add('poked'); b.textContent = '💥'; setMsg('啵！戳破紙張，揭曉分數…');
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if (res && (res.ok || res.already)) {
          b.textContent = `+${res.points}分`; all.forEach(x=>{if(x!==b)x.classList.add('dim');});
          setMsg(`戳中幸運格！獲得 +${res.points} 分！`); showScoreBanner(c, res.points);
        }
      });
    }
  });

  /* 2. 幸運紅包牆 */
  window.LOTTO_PLUGINS.push({
    title: '🧧 幸運紅包牆', hint: '選一個最有緣分的喜氣紅包打開吧！',
    render(c, fn) {
      let busy = false; const words = ['福','吉','星','旺','樂','讚'];
      c.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,86px);gap:10px;justify-content:center;margin:10px auto 14px">${words.map(w=>`<button type="button" class="re-card" style="height:92px;border-radius:14px;border:3px solid #3E3A39;background:#D9453D;color:#F6D27A;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;cursor:pointer"><div style="width:36px;height:36px;border-radius:50%;background:#F6D27A;border:2px solid #3E3A39;color:#D9453D;display:grid;place-items:center;font-size:18px;font-weight:700">${w}</div><span style="font-size:12px;margin-top:5px;color:#FFFDF5">點擊開啟</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev => {
        const b = ev.target.closest('.re-card'); if (!b || busy) return; busy = true; playTone(660, 0.08);
        const all = [...c.querySelectorAll('.re-card')]; all.forEach(x=>x.disabled=true);
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if (res && (res.ok || res.already)) {
          const others = [1,2,3,1,2].filter(n=>n!==res.points); let oi = 0;
          all.forEach(el => { const m = el===b; el.style.background=m?'#FFF3C4':'#FDEBE6'; el.style.color=m?'#D9453D':'#3E3A39'; el.style.opacity=m?'1':'0.55'; if(m)el.style.transform='scale(1.08)'; el.innerHTML=`<span style="font-size:20px;font-weight:700">+${m?res.points:(others[oi++]||1)}分</span>`; });
          setMsg(`喜氣紅包打開啦！獲得 +${res.points} 分！`); showScoreBanner(c, res.points);
        }
      });
    }
  });

  /* 3. 敲敲幸運金蛋 */
  window.LOTTO_PLUGINS.push({
    title: '🔨 敲敲幸運金蛋', hint: '選一顆閃亮金蛋敲破揭曉大獎！',
    render(c, fn) {
      let busy = false;
      c.innerHTML = `<div style="display:flex;justify-content:center;gap:12px;margin:12px auto 14px">${[1,2,3,4].map(n=>`<button type="button" class="ge-egg" style="width:72px;height:88px;border-radius:50% 50% 45% 45%;border:3px solid #3E3A39;background:#F6D27A;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;cursor:pointer"><span style="font-size:30px">🥚</span><span style="font-size:13px;font-weight:700">#${n}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev => {
        const b = ev.target.closest('.ge-egg'); if (!b || busy) return; busy = true; playTone(480, 0.08);
        const all = [...c.querySelectorAll('.ge-egg')]; all.forEach(x=>x.disabled=true);
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if (res && (res.ok || res.already)) {
          const others = [1,2,3,2].filter(n=>n!==res.points); let oi = 0;
          all.forEach(el => { const m = el===b; el.style.borderRadius='16px'; el.style.background=m?'#FFF3C4':'#EFECE6'; el.style.opacity=m?'1':'0.55'; if(m)el.style.transform='scale(1.1)'; el.innerHTML=`<span style="font-size:24px">${m?'🐣':'💥'}</span><span style="font-size:15px;font-weight:700;color:${m?'#D9453D':'#3E3A39'}">+${m?res.points:others[oi++]}分</span>`; });
          setMsg(`敲開金蛋！獲得 +${res.points} 分！`); showScoreBanner(c, res.points);
        }
      });
    }
  });

  /* 4. 射飛鏢氣球 */
  window.LOTTO_PLUGINS.push({
    title: '🎯 射飛鏢氣球', hint: '選一顆彩色氣球射出飛鏢！',
    render(c, fn) {
      let busy = false; const colors = ['#F2A497','#A8D3E6','#B9DAA5','#F6D27A','#D7C4F2','#F7B7D2'];
      c.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,86px);gap:10px;justify-content:center;margin:10px auto 14px">${colors.map((cl,i)=>`<button type="button" class="db-ball" style="height:86px;border-radius:16px;border:3px solid #3E3A39;background:#FFFEFA;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;cursor:pointer"><div style="width:42px;height:48px;border-radius:50% 50% 48% 48%;background:${cl};border:2.5px solid #3E3A39;display:grid;place-items:center;font-weight:700;font-size:15px">${i+1}</div><div style="width:2.5px;height:10px;background:#3E3A39"></div></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev => {
        const b = ev.target.closest('.db-ball'); if (!b || busy) return; busy = true; playTone(720, 0.07);
        const all = [...c.querySelectorAll('.db-ball')]; all.forEach(x=>x.disabled=true);
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if (res && (res.ok || res.already)) {
          b.style.transform='scale(1.12)'; b.style.background='#FFF3C4'; b.style.borderColor='#D9453D';
          b.innerHTML=`<span style="font-size:26px">💥</span><span style="font-size:16px;font-weight:700;color:#D9453D">+${res.points}分</span>`;
          all.forEach(el=>{if(el!==b)el.style.opacity='0.5';});
          setMsg(`正中氣球！獲得 +${res.points} 分！`); showScoreBanner(c, res.points);
        }
      });
    }
  });

  /* 5. 充氣爆氣球挑戰 */
  window.LOTTO_PLUGINS.push({
    title: '🎈 充氣爆氣球挑戰', hint: '連按 4 下把氣球吹爆揭曉分數！',
    render(c, fn) {
      let p=0, busy=false;
      c.innerHTML=`<div class="lp-stage balloon-stage"><div class="big-balloon" id="bb">0 / 4</div></div><button type="button" class="btn sm" id="pb">用力打氣！ 💨</button>`;
      c.querySelector('#pb').onclick=async function(){
        if(busy)return; p++; playTone(320 + p * 90, 0.08); const bb=c.querySelector('#bb');
        if(p<4){ bb.style.transform=`scale(${1+p*0.28})`; bb.textContent=`${p} / 4`; setMsg(p===3?'快爆啦！再打最後一下！':'氣球變大囉，繼續按！'); return; }
        busy=true; this.disabled=true; bb.classList.add('boom'); bb.textContent='💥';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ bb.textContent=`+${res.points} 分`; setMsg(`氣球炸出大驚喜！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 6. 狂點孵蛋大作戰 */
  window.LOTTO_PLUGINS.push({
    title: '🥚 狂點孵蛋大作戰', hint: '連點恐龍蛋 4 下，敲破蛋殼孵出寶寶！',
    render(c, fn) {
      let hits=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#E9F4E0;text-align:center"><div class="lp-tap-big" id="eggTap">🥚</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="eggBar"></div></div></div><button type="button" class="btn green sm" id="eggBtn">敲一下！(0/4)</button>`;
      const tap=async()=>{
        if(busy)return; hits++; playTone(380 + hits * 80, 0.07);
        const el=c.querySelector('#eggTap'), bar=c.querySelector('#eggBar'), btn=c.querySelector('#eggBtn');
        bar.style.width=`${hits*25}%`; el.style.animation='none'; void el.offsetWidth; el.style.animation='lpWobble .3s';
        if(hits<4){ btn.textContent=`敲一下！(${hits}/4)`; setMsg(`喀啦！裂痕越來越大囉 (${hits}/4)`); return; }
        busy=true; btn.disabled=true; btn.textContent='破殼而出！';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if(res && (res.ok || res.already)){ el.textContent=res.points>=3?'🐉':(res.points===2?'🦖':'🦕'); setMsg(`恐龍寶寶誕生！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#eggTap').onclick=tap; c.querySelector('#eggBtn').onclick=tap;
    }
  });

  /* 7. 搖搖可樂大噴發 */
  window.LOTTO_PLUGINS.push({
    title: '🥤 搖搖可樂大噴發', hint: '狂搖 4 下把汽水搖到噴發！',
    render(c, fn) {
      let s=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#FDEBE6;text-align:center"><div class="lp-tap-big" id="sodaTap">🥤</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="sodaBar"></div></div></div><button type="button" class="btn coral sm" id="sodaBtn">用力搖一搖！(0/4)</button>`;
      const tap=async()=>{
        if(busy)return; s++; playTone(300 + s * 100, 0.08);
        const el=c.querySelector('#sodaTap'), bar=c.querySelector('#sodaBar'), btn=c.querySelector('#sodaBtn');
        bar.style.width=`${s*25}%`; el.style.animation='none'; void el.offsetWidth; el.style.animation='lpShake .3s';
        if(s<4){ btn.textContent=`用力搖一搖！(${s}/4)`; setMsg(`氣泡狂冒！壓力指數 ${s*25}%`); return; }
        busy=true; btn.disabled=true; btn.textContent='咻——大噴發！'; el.textContent='🌋';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ setMsg(`汽水噴出大獎！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#sodaTap').onclick=tap; c.querySelector('#sodaBtn').onclick=tap;
    }
  });

  /* 8. 連敲破冰大挑戰 */
  window.LOTTO_PLUGINS.push({
    title: '🧊 連敲破冰大挑戰', hint: '用力敲冰磚 4 下，敲碎取出寶石！',
    render(c, fn) {
      let h=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#D6F0FA;text-align:center"><div class="lp-tap-big" id="iceTap">🧊</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="iceBar"></div></div></div><button type="button" class="btn sky sm" id="iceBtn">⛏️ 敲冰塊！(0/4)</button>`;
      const tap=async()=>{
        if(busy)return; h++; playTone(800 + h * 70, 0.06, 'square', 0.04);
        const el=c.querySelector('#iceTap'), bar=c.querySelector('#iceBar'), btn=c.querySelector('#iceBtn');
        bar.style.width=`${h*25}%`; el.style.animation='none'; void el.offsetWidth; el.style.animation='lpShake .25s';
        if(h<4){ btn.textContent=`⛏️ 敲冰塊！(${h}/4)`; setMsg(`冰塊出現裂痕囉 (${h}/4)`); return; }
        busy=true; btn.disabled=true; btn.textContent='敲破啦！';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if(res && (res.ok || res.already)){ el.textContent='💎'; setMsg(`救出閃亮寶石！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#iceTap').onclick=tap; c.querySelector('#iceBtn').onclick=tap;
    }
  });

  /* 9. 節奏大鼓狂敲 */
  window.LOTTO_PLUGINS.push({
    title: '🥁 節奏大鼓狂敲', hint: '連敲 4 下祭典大鼓，炸出好運彩帶！',
    render(c, fn) {
      let h=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#FFF3D1;text-align:center"><div class="lp-tap-big" id="drTap">🥁</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="drBar"></div></div></div><button type="button" class="btn sm" id="drBtn">咚！敲大鼓！(0/4)</button>`;
      const tap=async()=>{
        if(busy)return; h++; playTone(160 + h * 25, 0.12, 'triangle', 0.14);
        const el=c.querySelector('#drTap'), bar=c.querySelector('#drBar'), btn=c.querySelector('#drBtn');
        bar.style.width=`${h*25}%`; el.style.transform=`scale(${1+h*0.1})`; setTimeout(()=>el.style.transform='scale(1)',120);
        if(h<4){ btn.textContent=`咚！敲大鼓！(${h}/4)`; setMsg(`節奏超讚！繼續敲 (${h}/4)`); return; }
        busy=true; btn.disabled=true; btn.textContent='🎉 祭典大成功！'; el.textContent='🎊';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if(res && (res.ok || res.already)){ setMsg(`鼓聲響徹全班！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#drTap').onclick=tap; c.querySelector('#drBtn').onclick=tap;
    }
  });

  /* 10. 層層拆禮物 */
  window.LOTTO_PLUGINS.push({
    title: '🎁 層層拆禮物', hint: '連拆 3 層包裝紙揭曉神秘大禮！',
    render(c, fn) {
      let h=0, busy=false; const layers=['🎁','🎀','📦'];
      c.innerHTML=`<div class="lp-stage" style="background:#FFF7E6;text-align:center"><div class="lp-tap-big" id="gfTap">🎁</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="gfBar"></div></div></div><button type="button" class="btn coral sm" id="gfBtn">拆開包裝！(0/3)</button>`;
      const tap=async()=>{
        if(busy)return; h++; playTone(520 + h * 80, 0.08);
        const el=c.querySelector('#gfTap'), bar=c.querySelector('#gfBar'), btn=c.querySelector('#gfBtn');
        bar.style.width=`${Math.round(h*33.3)}%`;
        if(h<3){ el.textContent=layers[h]; btn.textContent=`拆開包裝！(${h}/3)`; setMsg(`哇，裡面還有一層！再拆一次！`); return; }
        busy=true; btn.disabled=true; btn.textContent='打開啦！'; el.textContent='✨';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if(res && (res.ok || res.already)){ el.textContent='🏆'; setMsg(`拆出超棒大禮！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#gfTap').onclick=tap; c.querySelector('#gfBtn').onclick=tap;
    }
  });

  /* 11. 快樂小農夫澆水 */
  window.LOTTO_PLUGINS.push({
    title: '🌱 快樂小農夫澆水', hint: '連按 3 下讓小樹苗開花結果！',
    render(c, fn) {
      let w=0, busy=false; const st=['🌱','🌿','🌳'];
      c.innerHTML=`<div class="lp-stage plant-stage"><div class="plant-bud" id="pb">🌱</div><div class="plant-pot" id="pp">小花盆</div></div><button type="button" class="btn green sm" id="wb">澆水施肥！(0/3)</button>`;
      c.querySelector('#wb').onclick=async function(){
        if(busy)return; w++; playTone(420 + w * 90, 0.08); const pb=c.querySelector('#pb');
        if(w<3){ pb.textContent=st[w]; pb.style.transform=`scale(${1+w*0.25})`; this.textContent=`澆水施肥！(${w}/3)`; return; }
        busy=true; this.disabled=true; this.textContent='🌸 開花結果啦！'; pb.style.transform='scale(1.65)';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ pb.textContent=res.points>=3?'🍎👑🍎':(res.points===2?'🍎🍎':'🍎'); const pp=c.querySelector('#pp'); pp.style.background='#F6D27A'; pp.style.color='#D9453D'; pp.textContent=`+${res.points} 分`; setMsg(`大豐收！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 12. 幸運銀漆刮刮樂 */
  window.LOTTO_PLUGINS.push({
    title: '🪙 幸運銀漆刮刮樂', hint: '連點 3 下刮開銀色塗層揭曉大獎！',
    render(c, fn) {
      let rubs=0, busy=false;
      c.innerHTML=`<div class="lp-stage scratch-stage"><div style="font-size:32px;font-weight:800;color:#D9453D" id="scRes">？</div><div class="scratch-cover" id="scCov">點我刮開銀漆 (0/3)</div></div>`;
      c.querySelector('#scCov').onclick=async function(){
        if(busy)return; rubs++; playTone(700, 0.06);
        if(rubs<3){ this.style.opacity=`${1-rubs*0.28}`; this.textContent=`繼續刮開 (${rubs}/3)`; return; }
        busy=true; this.style.opacity='0'; this.style.pointerEvents='none';
        const res=await fn(); if(res && (res.ok || res.already)){ c.querySelector('#scRes').textContent=`🎉 +${res.points} 分`; setMsg(`刮出好運！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 13. 魔法藥水調配師 */
  window.LOTTO_PLUGINS.push({
    title: '⚗️ 魔法藥水調配師', hint: '把 3 種魔法材料丟進鍋爐煉製藥水！',
    render(c, fn) {
      let a=0, busy=false;
      c.innerHTML=`<div class="lp-stage potion-stage"><div class="potion-ing"><button type="button" class="ing-btn">🍄 蘑菇</button><button type="button" class="ing-btn">🌿 幸運草</button><button type="button" class="ing-btn">✨ 星塵</button></div><div class="cauldron" id="ce">0 / 3</div></div>`;
      c.querySelector('.potion-ing').addEventListener('click', async ev=>{
        const b=ev.target.closest('.ing-btn'); if(!b||busy)return; b.disabled=true; a++; playTone(500 + a * 80, 0.08);
        const ce=c.querySelector('#ce'); ce.textContent=`${a} / 3`; if(a<3)return;
        busy=true; ce.textContent='💨 煉製中…';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,550))]);
        if(res && (res.ok || res.already)){ ce.style.background='#D9453D'; ce.style.color='#FFF3C4'; ce.textContent=`🧪 +${res.points}分`; setMsg(`煉製成功！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      });
    }
  });

  /* 14. 神秘海盜開寶箱 */
  window.LOTTO_PLUGINS.push({
    title: '🗝️ 神秘海盜開寶箱', hint: '選一個藏寶箱打開尋寶！',
    render(c, fn) {
      let busy=false; const names=['黃金寶箱','海洋寶箱','森林寶箱'];
      c.innerHTML=`<div class="lp-chests">${[0,1,2].map(i=>`<button type="button" class="lp-chest-btn" data-c="${i}"><span style="font-size:40px">🧰</span><span style="font-size:16px;font-weight:700">${names[i]}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-c]'); if(!b||busy)return; busy=true; playTone(560, 0.08);
        const pk=+b.dataset.c, all=[...c.querySelectorAll('.lp-chest-btn')]; all.forEach(x=>x.disabled=true); b.classList.add('opened');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,500))]);
        if(res && (res.ok || res.already)){
          const others=[1,2,3].filter(n=>n!==res.points); let oi=0;
          all.forEach((x,i)=>{ if(i===pk)x.innerHTML=`<span style="font-size:38px">✨</span><span style="font-size:24px;font-weight:700;color:#D9453D">+${res.points} 分</span>`; else{x.classList.add('dim');x.innerHTML=`<span style="font-size:32px">📦</span><span style="font-size:16px;font-weight:700">+${others[oi++]} 分</span>`;} });
          setMsg(`寶箱開啟！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 15. 幸運籤餅敲開樂 */
  window.LOTTO_PLUGINS.push({
    title: '🥠 幸運籤餅敲開樂', hint: '選一塊酥脆的幸運餅乾剝開！',
    render(c, fn) {
      let busy=false; const tags=['開心餅','智慧餅','勇氣餅'];
      c.innerHTML=`<div class="cookie-row">${tags.map((t,i)=>`<button type="button" class="cookie-btn" data-ck="${i}"><span style="font-size:40px">🥠</span><span style="font-size:16px;font-weight:700">${t}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-ck]'); if(!b||busy)return; busy=true; playTone(620, 0.08);
        const pk=+b.dataset.ck, all=[...c.querySelectorAll('.cookie-btn')]; all.forEach(x=>x.disabled=true);
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){
          const others=[1,2,3].filter(n=>n!==res.points); let oi=0;
          all.forEach((x,i)=>{ if(i===pk){x.classList.add('open'); x.innerHTML=`<span style="font-size:34px">📜</span><span style="font-size:22px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;} else{x.classList.add('dim'); x.innerHTML=`<span style="font-size:30px">🍪</span><span style="font-size:16px;font-weight:700">+${others[oi++]} 分</span>`;} });
          setMsg(`好運紙條揭曉！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 16. 草原打地鼠 */
  window.LOTTO_PLUGINS.push({
    title: '🔨 草原打地鼠', hint: '快點探頭的小地鼠敲出分數！',
    render(c, fn) {
      const cr=['🐹','🐰','🐻','🦊'];
      c.innerHTML=`<div class="lp-mole-stage">${[0,1,2,3].map(i=>`<button type="button" class="lp-hole-btn" data-h="${i}"><span class="lp-mole-critter">${cr[i]}</span><span class="lp-hole-pit"></span></button>`).join('')}</div>`;
      const holes=[...c.querySelectorAll('.lp-hole-btn')]; let act=0; holes[0].classList.add('up');
      const iv=setInterval(()=>{if(!holes[0].isConnected){clearInterval(iv);return;} holes.forEach(h=>h.classList.remove('up')); act=(act+1)%4; holes[act].classList.add('up'); holes[(act+2)%4].classList.add('up');},650);
      let busy=false;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-h]'); if(!b||busy)return; busy=true; clearInterval(iv); playTone(280, 0.09);
        const pk=+b.dataset.h; holes.forEach(h=>{h.disabled=true;h.classList.add('up');}); b.classList.add('bonked'); b.querySelector('.lp-mole-critter').textContent='💫';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){
          const others=[1,2,3,2].filter(n=>n!==res.points); let oi=0;
          holes.forEach((h,i)=>{if(i===pk)h.insertAdjacentHTML('beforeend',`<span class="lp-mole-pts">🔨 +${res.points}分</span>`); else{h.classList.add('dim');h.insertAdjacentHTML('beforeend',`<span class="lp-mole-pts" style="background:#FFF">+${others[oi++]}分</span>`);}});
          setMsg(`正中地鼠！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 17. 歡樂夾娃娃機 */
  window.LOTTO_PLUGINS.push({
    title: '🕹️ 歡樂夾娃娃機', hint: '看準爪子按下「下爪夾取」！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage lp-claw-box"><div class="lp-claw-rail"></div><div class="lp-claw-rig" id="cr"><div class="lp-claw-cable" id="cc"></div><div style="font-size:30px;margin-top:-4px">🪝</div></div><div style="position:absolute;bottom:46px;left:14px;right:14px;display:flex;justify-content:space-around;font-size:30px"><span>🧸</span><span>🥚</span><span>🎁</span><span>🌟</span></div></div><button type="button" class="btn green sm" id="gb">下爪夾取！</button>`;
      c.querySelector('#gb').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(440, 0.09); c.querySelector('#cr').classList.add('paused'); c.querySelector('#cc').style.height='86px';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,550))]);
        c.querySelector('#cc').style.height='24px'; await new Promise(r=>setTimeout(r,450));
        if(res && (res.ok || res.already)){ c.querySelector('#cr').insertAdjacentHTML('beforeend',`<div class="lp-claw-prize">+${res.points}</div>`); setMsg(`夾起幸運扭蛋！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 18. 街頭投籃機 */
  window.LOTTO_PLUGINS.push({
    title: '🏀 街頭投籃機', hint: '看準移動籃框投籃，空心入網 +3 分！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage hoop-stage" id="hs"><div class="hoop-rig" id="hr"><div class="hoop-board"><div class="hoop-sq"></div></div><div class="hoop-rim"></div><div class="hoop-net"></div></div><div class="bball" id="bb">🏀</div></div><button type="button" class="btn green sm" id="sh">投籃出手！</button>`;
      c.querySelector('#sh').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(520, 0.08);
        const sr=c.querySelector('#hs').getBoundingClientRect(), rig=c.querySelector('#hr'), rr=rig.getBoundingClientRect(), rl=rr.left-sr.left, cx=rl+rr.width/2;
        rig.classList.add('paused'); rig.style.left=`${rl}px`;
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,150))]);
        const pts=(res&&res.points)||1, bb=c.querySelector('#bb');
        bb.style.left=`${cx}px`; bb.style.bottom='136px'; bb.style.transform='translateX(-50%) scale(.72)';
        await new Promise(r=>setTimeout(r,420)); bb.style.bottom='72px';
        await new Promise(r=>setTimeout(r,300)); setMsg(`進球！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 19. 反應力抓流星 */
  window.LOTTO_PLUGINS.push({
    title: '⚡ 反應力抓流星', hint: '瞄準中間金色區域抓流星！',
    render(c, fn) {
      let busy=false, pos=8, dir=1, stop=false;
      c.innerHTML=`<div style="width:100%;max-width:340px;height:44px;margin:14px auto;border-radius:999px;background:#14456A;border:3px solid #3E3A39;position:relative;overflow:hidden"><div style="position:absolute;left:36%;width:28%;top:0;bottom:0;background:rgba(246,210,122,.45);border-left:2.5px dashed #F6D27A;border-right:2.5px dashed #F6D27A"></div><div id="scS" style="position:absolute;top:50%;left:8%;transform:translate(-50%,-50%);font-size:24px">🌠</div></div><button type="button" class="btn green sm" id="scB">抓流星！</button>`;
      const star=c.querySelector('#scS');
      const iv=setInterval(()=>{if(stop||!star.isConnected){clearInterval(iv);return;} pos+=dir*3.2; if(pos>=92){pos=92;dir=-1;} if(pos<=8){pos=8;dir=1;} star.style.left=`${pos}%`;},20);
      c.querySelector('#scB').onclick=async function(){
        if(busy)return; busy=true; stop=true; clearInterval(iv); this.disabled=true; playTone(880, 0.08);
        const res=await fn(); const pts=(res&&res.points)||1;
        star.style.left=pts>=3?'50%':`${pos}%`; star.textContent=pts>=3?'🌟':'⭐';
        setMsg(`抓住流星！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 20. 幸運籃子接星星 */
  window.LOTTO_PLUGINS.push({
    title: '🧺 幸運籃子接星星', hint: '看準搖擺籃子接住大星星！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage catch-stage" id="cs"><div class="fall-star" id="fs">⭐</div><div class="catch-basket" id="cb">接星星</div></div><button type="button" class="btn green sm" id="cbtn">接住星星！</button>`;
      c.querySelector('#cbtn').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(600, 0.08);
        const st=c.querySelector('#cs').getBoundingClientRect(), bk=c.querySelector('#cb'), br=bk.getBoundingClientRect();
        const curL=br.left-st.left; bk.classList.add('paused'); bk.style.left=`${curL}px`;
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,150))]);
        const pts=(res&&res.points)||1;
        const fs=c.querySelector('#fs'); fs.style.left=`${curL+br.width/2+(pts>=3?0:(pts===2?10:-18))}px`; fs.style.top='112px';
        await new Promise(r=>setTimeout(r,500)); fs.style.display='none'; bk.textContent=`⭐+${pts}分`;
        setMsg(`成功接住大星星！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 21. 旋轉射箭靶 */
  window.LOTTO_PLUGINS.push({
    title: '🎯 旋轉射箭靶', hint: '瞄準紅心放箭射擊！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage arch-stage"><div class="arch-target" id="at"></div></div><button type="button" class="btn green sm" id="sa">放箭射擊！</button>`;
      c.querySelector('#sa').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(760, 0.06); const at=c.querySelector('#at'); at.classList.add('paused');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ const off=res.points>=3?0:(res.points===2?22:40); at.insertAdjacentHTML('beforeend',`<div class="arch-arrow" style="top:${42-off}px;left:${48+off}px">🎯</div>`); setMsg(`命中標靶！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 22. 外星飛碟抓牛牧場 */
  window.LOTTO_PLUGINS.push({
    title: '🛸 外星飛碟抓牛牧場', hint: '發射牽引光束吸走幸運乳牛！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage ufo-stage" id="us"><div class="ufo-ship" id="sh">🛸</div><div class="ufo-beam" id="bm"></div><div class="ufo-cow" id="cw" style="left:45%">🐄</div></div><button type="button" class="btn green sm" id="bb">發射光束！</button>`;
      c.querySelector('#bb').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(420, 0.14);
        const sr=c.querySelector('#us').getBoundingClientRect(), sh=c.querySelector('#sh'), ur=sh.getBoundingClientRect(), ul=ur.left-sr.left;
        sh.classList.add('paused'); sh.style.left=`${ul}px`; const bm=c.querySelector('#bm'); bm.style.left=`${ul-4}px`; bm.style.height='106px';
        const cw=c.querySelector('#cw'); cw.style.left=`${ul+4}px`;
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,200))]);
        cw.style.bottom='96px'; cw.style.transform='scale(.5) rotate(25deg)'; await new Promise(r=>setTimeout(r,500)); bm.style.height='0'; cw.style.display='none';
        if(res && (res.ok || res.already)){ setMsg(`外星捕獲成功！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 23. 魔術師三杯猜球 */
  window.LOTTO_PLUGINS.push({
    title: '🎩 魔術師三杯猜球', hint: '魔術師洗牌後，憑直覺選一個杯子！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#FFF7E6"><div class="cups-row"><button type="button" class="magic-cup" data-m="0">🥤</button><button type="button" class="magic-cup" data-m="1">🥤</button><button type="button" class="magic-cup" data-m="2">🥤</button></div></div>`;
      const cups=[...c.querySelectorAll('.magic-cup')];
      c.querySelector('.cups-row').addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-m]'); if(!b||busy)return; busy=true; playTone(500, 0.08); cups.forEach(x=>x.disabled=true);
        cups.forEach((x,i)=>x.style.transform=`translateX(${(i-1)*18}px)`); await new Promise(r=>setTimeout(r,260));
        cups.forEach(x=>x.style.transform='translateX(0)');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,350))]);
        if(res && (res.ok || res.already)){ b.style.background='#FFF3C4'; b.textContent=`+${res.points}`; setMsg(`猜中幸運球！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      });
    }
  });

  /* 24. 神準剪刀石頭布 */
  window.LOTTO_PLUGINS.push({
    title: '✊ 神準剪刀石頭布', hint: '出拳對決，贏了最高 +3 分！',
    render(c, fn) {
      let busy=false; const m=['✌️','✊','🖐️'];
      c.innerHTML=`<div class="lp-stage" style="background:#EBF6FC;text-align:center;font-size:44px;padding:18px" id="rpsOut">🤖 ❓</div><div style="display:flex;justify-content:center;gap:10px">${m.map((ic,i)=>`<button type="button" class="btn sm" data-r="${i}">${ic}</button>`).join('')}</div>`;
      c.lastElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-r]'); if(!b||busy)return; busy=true; playTone(580, 0.08); const u=+b.dataset.r;
        c.querySelectorAll('[data-r]').forEach(x=>x.disabled=true);
        const res=await fn(); const pts=(res&&res.points)||1;
        const bot = pts>=3 ? (u+1)%3 : (pts===2 ? u : (u+2)%3);
        c.querySelector('#rpsOut').textContent=`${m[u]} VS ${m[bot]}`;
        setMsg(pts>=3?`你贏啦！獲得 +${pts} 分！`:(pts===2?`平手！獲得 +${pts} 分！`:`惜敗安慰獎 +${pts} 分！`)); showScoreBanner(c,pts);
      });
    }
  });

  /* 25. 幸運爬格子 */
  window.LOTTO_PLUGINS.push({
    title: '🪜 幸運爬格子', hint: '選擇一條起點路線，順著橫線爬向終點！',
    render(c, fn) {
      let busy = false; const route = { map:[2,1,0], paths:['M45,5 V35 H155 V55 H265 V105','M155,5 V35 H45 V75 H155 V105','M265,5 V55 H155 V75 H45 V105'] };
      c.innerHTML = `<div class="ladder-box"><div class="ladder-top"><button type="button" class="ladder-start" data-ls="0">A</button><button type="button" class="ladder-start" data-ls="1">B</button><button type="button" class="ladder-start" data-ls="2">C</button></div><svg class="ladder-svg" viewBox="0 0 310 110"><line x1="45" y1="5" x2="45" y2="105" stroke="#3E3A39" stroke-width="4"/><line x1="155" y1="5" x2="155" y2="105" stroke="#3E3A39" stroke-width="4"/><line x1="265" y1="5" x2="265" y2="105" stroke="#3E3A39" stroke-width="4"/><line x1="45" y1="35" x2="155" y2="35" stroke="#3E3A39" stroke-width="4"/><line x1="155" y1="55" x2="265" y2="55" stroke="#3E3A39" stroke-width="4"/><line x1="45" y1="75" x2="155" y2="75" stroke="#3E3A39" stroke-width="4"/><path id="lTrace" d="" fill="none" stroke="#D9453D" stroke-width="6" stroke-linecap="round"/></svg><div class="ladder-bot"><div class="ladder-end" id="le0">？</div><div class="ladder-end" id="le1">？</div><div class="ladder-end" id="le2">？</div></div></div>`;
      c.querySelector('.ladder-top').addEventListener('click', async ev=>{
        const b = ev.target.closest('[data-ls]'); if(!b||busy)return; busy=true; playTone(520, 0.08);
        const s=+b.dataset.ls; c.querySelectorAll('.ladder-start').forEach(x=>x.disabled=true); b.classList.add('on');
        c.querySelector('#lTrace').setAttribute('d', route.paths[s]); setMsg('順著梯子往下爬囉…');
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,550))]);
        if(res && (res.ok || res.already)){
          const endIdx=route.map[s], others=[1,2,3].filter(n=>n!==res.points); let oi=0;
          [0,1,2].forEach(i=>{const el=c.querySelector('#le'+i); if(i===endIdx){el.classList.add('win');el.textContent=`+${res.points} 分`;}else el.textContent=`+${others[oi++]} 分`;});
          setMsg(`抵達終點！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 26. 幸運扭蛋機 */
  window.LOTTO_PLUGINS.push({
    title: '🔮 幸運扭蛋機', hint: '轉動黃色旋鈕掉出幸運扭蛋！',
    render(c, fn) {
      let busy = false;
      c.innerHTML = `<div class="gacha-machine"><div class="gacha-globe" id="gGlobe"><div class="gacha-mini" style="bottom:8px;left:22px;background:#F6D27A"></div><div class="gacha-mini" style="bottom:12px;left:58px;background:#A8D3E6"></div><div class="gacha-mini" style="bottom:8px;right:24px;background:#B9DAA5"></div><div class="gacha-mini" style="bottom:36px;left:40px;background:#F2A497"></div></div><div class="gacha-base"><button type="button" class="gacha-knob" id="gKnob">轉動</button><div class="gacha-exit" id="gExit"></div></div></div>`;
      c.querySelector('#gKnob').onclick = async function(){
        if(busy)return; busy=true; this.disabled=true; this.classList.add('turned'); playTone(460, 0.1);
        c.querySelector('#gGlobe').classList.add('shake'); setMsg('喀啦喀啦…扭蛋滾下來啦！');
        const [res] = await Promise.all([fn(), new Promise(r=>setTimeout(r,600))]);
        c.querySelector('#gGlobe').classList.remove('shake');
        if(res && (res.ok || res.already)){ c.querySelector('#gExit').innerHTML=`<div class="gacha-cap">+${res.points}</div>`; setMsg(`掉出幸運扭蛋！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 27. 幸運拉霸機 */
  window.LOTTO_PLUGINS.push({
    title: '🎰 幸運拉霸機', hint: '拉下拉桿轉出三連線大獎！',
    render(c, fn) {
      let busy=false; const ic=['⭐','💎','👑','🍀','🚀','🎁'];
      c.innerHTML=`<div style="display:inline-flex;gap:10px;margin:10px auto 14px;padding:14px 18px;border-radius:18px;background:#FFF3C4;border:3px solid #3E3A39;box-shadow:4px 4px 0 #3E3A39"><div class="sr" style="width:64px;height:74px;border-radius:12px;background:#FFF;border:3px solid #3E3A39;display:grid;place-items:center;font-size:34px">❓</div><div class="sr" style="width:64px;height:74px;border-radius:12px;background:#FFF;border:3px solid #3E3A39;display:grid;place-items:center;font-size:34px">❓</div><div class="sr" style="width:64px;height:74px;border-radius:12px;background:#FFF;border:3px solid #3E3A39;display:grid;place-items:center;font-size:34px">❓</div></div><div><button type="button" class="btn green sm" id="sp">拉下拉桿！</button></div>`;
      const reels=[...c.querySelectorAll('.sr')];
      c.querySelector('#sp').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(520, 0.08);
        const ts=reels.map((el,idx)=>{let i=idx; return setInterval(()=>el.textContent=ic[i++%ic.length],75);});
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,850))]);
        const target=res&&res.points>=3?'👑':(res&&res.points===2?'💎':'⭐');
        [0,300,600].forEach((d,i)=>setTimeout(()=>{clearInterval(ts[i]); reels[i].textContent=target; playTone(600+i*100,0.06); if(i===2&&res){reels[1].textContent=`+${res.points}分`; reels[1].style.fontSize='20px'; reels[1].style.color='#D9453D'; setMsg(`三連線大獎！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);}},d));
      };
    }
  });

  /* 28. 夜市丟沙包砸瓶子 */
  window.LOTTO_PLUGINS.push({
    title: '🍼 夜市丟沙包砸瓶子', hint: '砸倒幾瓶牛奶罐就得幾分！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage bottle-stage"><div class="bottle-row"><div class="milk-bottle" id="mb0">🥛</div><div class="milk-bottle" id="mb1">🥛</div><div class="milk-bottle" id="mb2">🥛</div></div><button type="button" class="btn green sm" id="throwBag">丟出沙包！ 🥎</button></div>`;
      c.querySelector('#throwBag').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(400, 0.09); setMsg('咻——沙包飛向牛奶瓶！');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){
          const k=Math.min(3,Math.max(1,res.points));
          for(let i=0;i<k;i++){const b=c.querySelector('#mb'+i); b.classList.add(i%2===0?'fall-l':'fall-r'); b.textContent='💥';}
          setMsg(`砸倒了 ${k} 瓶牛奶罐！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      };
    }
  });

  /* 29. 幸運保齡球 */
  window.LOTTO_PLUGINS.push({
    title: '🎳 幸運保齡球', hint: '球路越靠近紅心撞倒越多瓶！全倒 +3 分！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage bowl-lane"><div class="bowl-pins"><div class="bpin" id="bp0"></div><div class="bpin" id="bp1"></div><div class="bpin" id="bp2"></div><div class="bpin" id="bp3"></div><div class="bpin" id="bp4"></div></div><div class="bowl-ball" id="bBall">🎳</div></div><button type="button" class="btn green sm" id="rollBowl">滾出保齡球！</button>`;
      c.querySelector('#rollBowl').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(320, 0.1); setMsg('咕嚕嚕…保齡球衝向球瓶！');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,200))]);
        const pts=(res&&res.points)||1;
        const offsetX=pts>=3?0:(pts===2?24:-44);
        const knocked=pts>=3?[0,1,2,3,4]:(pts===2?[2,3,4]:[0,1]);
        c.querySelector('#bBall').style.transform=`translate(${offsetX}px,-108px) scale(.75)`;
        await new Promise(r=>setTimeout(r,450));
        knocked.forEach(i=>c.querySelector('#bp'+i).classList.add(i<=2?'knock-l':'knock-r'));
        setMsg(pts>=3?`STRIKE 全倒！獲得 +${pts} 分！`:`撞倒 ${knocked.length} 支球瓶！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 30. 幸運大骰子 */
  window.LOTTO_PLUGINS.push({
    title: '🎲 幸運大骰子', hint: '擲出大骰子，看看骰出幾分！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="dice-stage"><div class="dice-cube" id="dCube">🎲</div></div><button type="button" class="btn green sm" id="rollDice">擲出大骰子！</button>`;
      c.querySelector('#rollDice').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(480, 0.08); const cube=c.querySelector('#dCube'); cube.classList.add('rolling');
        const faces=['+1','+2','+3','⭐']; let i=0; const iv=setInterval(()=>cube.textContent=faces[i++%4],90);
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,700))]);
        clearInterval(iv); cube.classList.remove('rolling');
        if(res && (res.ok || res.already)){ cube.textContent=`+${res.points}`; setMsg(`擲出幸運點數 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 31. 草原趣味賽馬 */
  window.LOTTO_PLUGINS.push({
    title: '🐎 草原趣味賽馬', hint: '選一匹小馬應援，名次越高分數越高！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage horse-track"><div class="horse-lane"><span class="horse-runner" id="hr0">🐎</span><div class="horse-finish"></div></div><div class="horse-lane"><span class="horse-runner" id="hr1">🦄</span><div class="horse-finish"></div></div><div class="horse-lane"><span class="horse-runner" id="hr2">🦓</span><div class="horse-finish"></div></div></div><div class="horse-btns"><button type="button" class="btn sm" data-h="0">1號駿馬</button><button type="button" class="btn sm sky" data-h="1">2號獨角獸</button><button type="button" class="btn sm coral" data-h="2">3號斑馬</button></div>`;
      c.querySelector('.horse-btns').addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-h]'); if(!b||busy)return; busy=true; playTone(620, 0.09); const pick=+b.dataset.h;
        c.querySelectorAll('[data-h]').forEach(x=>x.disabled=true); setMsg('砰！起跑槍響，全速衝刺！');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,150))]);
        const pts=(res&&res.points)||1;
        const myD=pts>=3?280:(pts===2?245:210);
        const od=pts>=3?[235,210]:(pts===2?[280,210]:[280,250]); let oi=0;
        [0,1,2].forEach(i=>c.querySelector('#hr'+i).style.left=(i===pick?myD:od[oi++])+'px');
        await new Promise(r=>setTimeout(r,1050));
        b.textContent=`🏆 +${pts}分`; setMsg(`第 ${pts>=3?'1':(pts===2?'2':'3')} 名衝線！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      });
    }
  });

  /* 32. 池塘釣大魚 */
  window.LOTTO_PLUGINS.push({
    title: '🎣 池塘釣大魚', hint: '浮標晃動啦，快用力拉竿！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage fish-pond" id="fp"><div style="position:absolute;top:12px;right:18px;font-size:36px">🎣</div><div class="fish-bobber bite" id="fb">🔴</div></div><button type="button" class="btn green sm" id="pr">用力拉竿！</button>`;
      c.querySelector('#pr').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(540, 0.08); const fb=c.querySelector('#fb'); fb.classList.remove('bite'); fb.style.top='20px';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,500))]);
        if(res && (res.ok || res.already)){ fb.style.display='none'; c.querySelector('#fp').insertAdjacentHTML('beforeend',`<div class="fish-catch">${res.points>=3?'🐋':(res.points===2?'🐟':'🦐')}</div>`); setMsg(`釣到大寶物！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 33. 遊樂園大力士槌 */
  window.LOTTO_PLUGINS.push({
    title: '🔨 遊樂園大力士槌', hint: '全力敲擊，看能量柱能衝多高！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage hammer-stage"><div style="font-size:46px;transition:transform .25s" id="hm">🔨</div><div class="tower-bar"><div class="tower-bell" id="tb">🔔</div><div class="tower-fill" id="tf"></div></div></div><button type="button" class="btn green sm" id="sm">全力敲擊！</button>`;
      c.querySelector('#sm').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(260, 0.12); c.querySelector('#hm').style.transform='rotate(55deg) translateY(14px)';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,200))]);
        const pts=(res&&res.points)||1; c.querySelector('#tf').style.height=pts>=3?'100%':(pts===2?'68%':'42%');
        await new Promise(r=>setTimeout(r,550)); if(pts>=3)c.querySelector('#tb').style.animation='lpShake .4s infinite';
        setMsg(`敲出驚人力量！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 34. 夜市彈珠台大冒險 */
  window.LOTTO_PLUGINS.push({
    title: '🔮 夜市彈珠台大冒險', hint: '發射彈珠看看掉進哪一格！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage pinball-box"><div class="pb-ball" id="pb"></div><div class="pb-slots"><div class="pb-slot" id="ps0">？</div><div class="pb-slot" id="ps1">？</div><div class="pb-slot" id="ps2">？</div></div></div><button type="button" class="btn green sm" id="pl">發射彈珠！</button>`;
      c.querySelector('#pl').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(600, 0.07); const pb=c.querySelector('#pb'), p=fn();
        for(const b of [{top:'54px',left:'36%'},{top:'94px',left:'64%'}]){await new Promise(r=>setTimeout(r,260)); pb.style.top=b.top; pb.style.left=b.left; playTone(520,0.05);}
        const res=await p; const ts=Math.floor(Math.random()*3); await new Promise(r=>setTimeout(r,240)); pb.style.top='144px'; pb.style.left=['18%','50%','82%'][ts];
        await new Promise(r=>setTimeout(r,260));
        if(res && (res.ok || res.already)){
          const others=[1,2,3].filter(n=>n!==res.points); let oi=0;
          [0,1,2].forEach(i=>{const el=c.querySelector('#ps'+i); if(i===ts){el.classList.add('win');el.textContent=`+${res.points} 分`;}else el.textContent=`+${others[oi++]} 分`;});
          setMsg(`彈珠進洞！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      };
    }
  });

  /* 35. 太空火箭發射台 */
  window.LOTTO_PLUGINS.push({
    title: '🚀 太空火箭發射台', hint: '按下「點火發射」，看火箭衝上哪個星層！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage rocket-stage"><div class="rocket-ship" id="rk">🚀</div></div><button type="button" class="btn green sm" id="rkBtn">點火發射！</button>`;
      c.querySelector('#rkBtn').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(220, 0.2, 'sawtooth', 0.04); setMsg('3、2、1…點火升空！');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,200))]);
        const pts=(res&&res.points)||1;
        c.querySelector('#rk').style.transform=`translateY(-${pts>=3?115:(pts===2?82:50)}px) scale(1.1)`;
        await new Promise(r=>setTimeout(r,850)); setMsg(`火箭衝上高空！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });

  /* 36. 深海潛水尋珍珠 */
  window.LOTTO_PLUGINS.push({
    title: '🤿 深海潛水尋珍珠', hint: '點擊「下潛尋寶！」，潛入海底打開巨型珍珠貝！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage diver-sea"><div class="diver-char" id="de">🤿</div><div style="position:absolute;top:52px;right:56px;font-size:24px;opacity:.7">🐠</div><div style="position:absolute;bottom:68px;left:42px;font-size:24px;opacity:.7">🐙</div><div class="diver-pearl" id="pe">🦪 珍珠貝</div></div><button type="button" class="btn sky sm" id="dv">🫧 下潛尋寶！</button>`;
      c.querySelector('#dv').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(380, 0.1); const de=c.querySelector('#de'); de.style.top='112px'; de.style.left='155px';
        setMsg('咕嚕嚕…潛水員游向海底巨型珍珠貝！');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,750))]);
        if(res && (res.ok || res.already)){ const pe=c.querySelector('#pe'); pe.style.background='#FFF3C4'; pe.style.borderColor='#D9453D'; pe.style.color='#D9453D'; pe.textContent=`✨ +${res.points} 分`; setMsg(`找到閃亮大珍珠！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 37. 荷葉青蛙跳跳樂 */
  window.LOTTO_PLUGINS.push({
    title: '🐸 荷葉青蛙跳跳樂', hint: '點擊「青蛙出發！」，跳過三片荷葉抵達寶藏！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage frog-pond"><div class="lily-pad" style="top:120px;left:24px"></div><div class="lily-pad" style="top:72px;left:112px"></div><div class="lily-pad" style="top:116px;left:198px"></div><div class="lily-pad" style="top:58px;left:265px;background:#F6D27A"></div><div class="frog-char" id="fe" style="top:96px;left:40px">🐸</div><div style="position:absolute;top:32px;left:282px;font-size:28px" id="fg">🎁</div></div><button type="button" class="btn green sm" id="fj">🐸 青蛙出發！</button>`;
      c.querySelector('#fj').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; const fe=c.querySelector('#fe'), p=fn();
        setMsg('呱呱！小青蛙正在荷葉上跳躍…');
        for(const h of [{top:'48px',left:'128px'},{top:'92px',left:'214px'},{top:'34px',left:'278px'}]){await new Promise(r=>setTimeout(r,260)); playTone(460,0.06); fe.style.top=h.top; fe.style.left=h.left;}
        const res=await p; if(res && (res.ok || res.already)){ c.querySelector('#fg').textContent='✨'; setMsg(`小青蛙順利抵達寶藏！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 38. 夢幻杯子蛋糕裝飾 */
  window.LOTTO_PLUGINS.push({
    title: '🧁 夢幻杯子蛋糕裝飾', hint: '挑一款你最喜歡的甜點配料放上杯子蛋糕吧！',
    render(c, fn) {
      let busy=false; const ts=[{ic:'🍓',n:'大草莓'},{ic:'🍒',n:'紅櫻桃'},{ic:'🍫',n:'巧克力'}];
      c.innerHTML=`<div class="lp-stage cupcake-stage"><div class="cupcake-top" id="ct">✨</div><div class="cupcake-base" id="cb">杯子蛋糕</div></div><div style="display:flex;justify-content:center;gap:10px">${ts.map((t,i)=>`<button type="button" class="btn sm coral" data-t="${i}">${t.ic} ${t.n}</button>`).join('')}</div>`;
      c.lastElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-t]'); if(!b||busy)return; busy=true; playTone(640, 0.08);
        const pick=ts[+b.dataset.t]; c.querySelectorAll('[data-t]').forEach(x=>x.disabled=true); c.querySelector('#ct').textContent=pick.ic;
        setMsg(`放上美味的${pick.n}，正在計算美味分數…`);
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ const cb=c.querySelector('#cb'); cb.style.background='#F6D27A'; cb.style.color='#D9453D'; cb.textContent=`+${res.points} 分`; setMsg(`超完美甜點完成！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      });
    }
  });

  /* 39. 恐龍腳印大追蹤 */
  window.LOTTO_PLUGINS.push({
    title: '🦕 恐龍腳印大追蹤', hint: '點擊「追蹤腳印！」，沿著神秘腳印找到恐龍寶藏窩！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage dino-map"><div class="dino-step" id="d0" style="bottom:20px;left:28px">🐾</div><div class="dino-step" id="d1" style="bottom:56px;left:96px">🐾</div><div class="dino-step" id="d2" style="bottom:92px;left:168px">🐾</div><div class="dino-nest" id="dn">🥚 恐龍窩</div></div><button type="button" class="btn green sm" id="tb">🔍 追蹤腳印！</button>`;
      c.querySelector('#tb').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; const p=fn();
        setMsg('順著大腳印一步一步往前追蹤…');
        for(let i=0;i<3;i++){await new Promise(r=>setTimeout(r,250)); playTone(320+i*60,0.07); c.querySelector('#d'+i).classList.add('lit');}
        const res=await p; if(res && (res.ok || res.already)){ const dn=c.querySelector('#dn'); dn.style.background='#FFF3C4'; dn.style.borderColor='#D9453D'; dn.style.color='#D9453D'; dn.textContent=`🦖 +${res.points} 分`; setMsg(`找到恐龍寶藏窩了！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 40. 遊樂園幸運摩天輪 */
  window.LOTTO_PLUGINS.push({
    title: '🎡 遊樂園幸運摩天輪', hint: '點擊「啟動摩天輪！」，看看最高點停在哪個車廂！',
    render(c, fn) {
      let busy=false; const cars=[{bg:'#F6D27A',s:'top:-16px;left:51px'},{bg:'#F2A497',s:'top:51px;right:-16px'},{bg:'#A8D3E6',s:'bottom:-16px;left:51px'},{bg:'#B9DAA5',s:'top:51px;left:-16px'}];
      c.innerHTML=`<div class="lp-stage ferris-stage"><div class="ferris-wheel" id="fw">${cars.map(x=>`<div class="ferris-car" style="background:${x.bg};${x.s}">⭐</div>`).join('')}</div><div class="ferris-center" id="fc">🎡</div></div><button type="button" class="btn sky sm" id="fb">🎡 啟動摩天輪！</button>`;
      c.querySelector('#fb').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(480, 0.12); c.querySelector('#fw').style.transform=`rotate(${720+Math.floor(Math.random()*360)}deg)`;
        setMsg('摩天輪緩緩升上高空，風景真美…');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,1400))]);
        if(res && (res.ok || res.already)){ c.querySelector('#fc').textContent=`+${res.points} 分`; setMsg(`摩天輪抵達最高點！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* ================ v2.0 全新加碼 10 款遊戲 ================ */

  /* 41. 潮流盲盒大開箱 */
  window.LOTTO_PLUGINS.push({
    title: '📦 潮流盲盒大開箱', hint: '選一個神秘公仔盲盒，搖一搖拆開看隱藏款！',
    render(c, fn) {
      let busy=false; const boxes=['粉紅盒','天空盒','檸檬盒'];
      c.innerHTML=`<div class="lp-chests">${boxes.map((b,i)=>`<button type="button" class="lp-chest-btn" data-mb="${i}"><span style="font-size:40px">📦</span><span style="font-size:15px;font-weight:700">${b}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-mb]'); if(!b||busy)return; busy=true; playTone(560,0.08);
        const all=[...c.querySelectorAll('.lp-chest-btn')]; all.forEach(x=>x.disabled=true); b.classList.add('opened');
        setMsg('搖一搖盲盒…會是隱藏款嗎？');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,500))]);
        if(res && (res.ok || res.already)){
          const icon = res.points>=3?'🦄':(res.points===2?'🧸':'🐥');
          b.innerHTML=`<span style="font-size:38px">${icon}</span><span style="font-size:20px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
          all.forEach(x=>{if(x!==b)x.classList.add('dim');});
          setMsg(res.points>=3?'天啊！抽中超稀有隱藏款！':'開出可愛公仔啦！'); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 42. 彩虹幸運大轉盤 */
  window.LOTTO_PLUGINS.push({
    title: '🎡 彩虹幸運大轉盤', hint: '用力轉動大轉盤，指針停下揭曉分數！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="spin-wheel-wrap"><div class="spin-pointer">🔻</div><div class="spin-wheel" id="sw"></div></div><button type="button" class="btn coral sm" id="swBtn">旋轉大轉盤！</button>`;
      c.querySelector('#swBtn').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(520,0.1);
        c.querySelector('#sw').style.transform=`rotate(${1080+Math.floor(Math.random()*360)}deg)`;
        setMsg('轉盤飛速旋轉中…停在哪裡呢？');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,1500))]);
        if(res && (res.ok || res.already)){ setMsg(`轉盤停在幸運區！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
    }
  });

  /* 43. 夜市糖葫蘆串串樂 */
  window.LOTTO_PLUGINS.push({
    title: '🍡 夜市糖葫蘆串串樂', hint: '連按 3 下裹上晶瑩糖衣，串起好運！',
    render(c, fn) {
      let n=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#FDEBE6;text-align:center"><div class="lp-tap-big" id="thTap">🍡</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="thBar"></div></div></div><button type="button" class="btn coral sm" id="thBtn">裹糖衣！(0/3)</button>`;
      const tap=async()=>{
        if(busy)return; n++; playTone(550+n*100,0.08);
        const el=c.querySelector('#thTap'), bar=c.querySelector('#thBar'), btn=c.querySelector('#thBtn');
        bar.style.width=`${Math.round(n*33.3)}%`; el.style.transform=`scale(${1+n*0.12})`; setTimeout(()=>el.style.transform='scale(1)',120);
        if(n<3){ btn.textContent=`裹糖衣！(${n}/3)`; setMsg(`刷上甜甜糖漿 (${n}/3)`); return; }
        busy=true; btn.disabled=true; btn.textContent='✨ 酥脆完成！'; el.textContent='🍓';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ setMsg(`糖葫蘆超級閃亮！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#thTap').onclick=tap; c.querySelector('#thBtn').onclick=tap;
    }
  });

  /* 44. 火山能量大爆發 */
  window.LOTTO_PLUGINS.push({
    title: '🌋 火山能量大爆發', hint: '連點 4 下蓄滿岩漿能量，噴出寶石！',
    render(c, fn) {
      let n=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#FFE8D6;text-align:center"><div class="lp-tap-big" id="vlTap">⛰️</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="vlBar"></div></div></div><button type="button" class="btn coral sm" id="vlBtn">蓄能！(0/4)</button>`;
      const tap=async()=>{
        if(busy)return; n++; playTone(180+n*60,0.1,'sawtooth',0.04);
        const el=c.querySelector('#vlTap'), bar=c.querySelector('#vlBar'), btn=c.querySelector('#vlBtn');
        bar.style.width=`${n*25}%`; el.style.animation='none'; void el.offsetWidth; el.style.animation='lpShake .25s';
        if(n<4){ btn.textContent=`蓄能！(${n}/4)`; setMsg(`地動山搖！能量 ${n*25}%`); return; }
        busy=true; btn.disabled=true; btn.textContent='💥 爆發啦！'; el.textContent='🌋';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){ setMsg(`火山噴出寶石雨！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#vlTap').onclick=tap; c.querySelector('#vlBtn').onclick=tap;
    }
  });

  /* 45. 魔法水晶球占卜 */
  window.LOTTO_PLUGINS.push({
    title: '🔮 魔法水晶球占卜', hint: '連摸 3 下水晶球，預見今天的幸運分數！',
    render(c, fn) {
      let n=0, busy=false;
      c.innerHTML=`<div class="lp-stage" style="background:#EDE9FE;text-align:center"><div class="lp-tap-big" id="cbTap">🔮</div><div class="lp-prog-bar"><div class="lp-prog-fill" id="cbBar"></div></div></div><button type="button" class="btn sky sm" id="cbBtn">感應魔力！(0/3)</button>`;
      const tap=async()=>{
        if(busy)return; n++; playTone(700+n*120,0.1);
        const el=c.querySelector('#cbTap'), bar=c.querySelector('#cbBar'), btn=c.querySelector('#cbBtn');
        bar.style.width=`${Math.round(n*33.3)}%`;
        if(n<3){ btn.textContent=`感應魔力！(${n}/3)`; setMsg('水晶球開始發光囉…'); return; }
        busy=true; btn.disabled=true; btn.textContent='✨ 占卜完成'; el.textContent='🌟';
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,500))]);
        if(res && (res.ok || res.already)){ setMsg(`預言成真！獲得 +${res.points} 分！`); showScoreBanner(c,res.points); }
      };
      c.querySelector('#cbTap').onclick=tap; c.querySelector('#cbBtn').onclick=tap;
    }
  });

  /* 46. 聖誕襪驚喜拆禮 */
  window.LOTTO_PLUGINS.push({
    title: '🧦 聖誕襪驚喜拆禮', hint: '挑一隻掛在壁爐邊的聖誕襪摸獎！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-chests">${['紅襪子','綠襪子','金襪子'].map((s,i)=>`<button type="button" class="lp-chest-btn" data-st="${i}"><span style="font-size:40px">🧦</span><span style="font-size:15px;font-weight:700">${s}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-st]'); if(!b||busy)return; busy=true; playTone(659,0.09);
        const all=[...c.querySelectorAll('.lp-chest-btn')]; all.forEach(x=>x.disabled=true); b.classList.add('opened');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){
          b.innerHTML=`<span style="font-size:38px">🎅</span><span style="font-size:20px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
          all.forEach(x=>{if(x!==b)x.classList.add('dim');});
          setMsg(`聖誕老人送禮啦！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 47. 美味披薩切切樂 */
  window.LOTTO_PLUGINS.push({
    title: '🍕 美味披薩切切樂', hint: '挑選一塊起司拉絲的大披薩！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-chests">${['夏威夷','海鮮總匯','瑪格麗特'].map((p,i)=>`<button type="button" class="lp-chest-btn" data-pz="${i}"><span style="font-size:40px">🍕</span><span style="font-size:14px;font-weight:700">${p}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-pz]'); if(!b||busy)return; busy=true; playTone(500,0.08);
        const all=[...c.querySelectorAll('.lp-chest-btn')]; all.forEach(x=>x.disabled=true); b.classList.add('opened');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,450))]);
        if(res && (res.ok || res.already)){
          b.innerHTML=`<span style="font-size:36px">🧀</span><span style="font-size:20px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
          all.forEach(x=>{if(x!==b)x.classList.add('dim');});
          setMsg(`超級拉絲大披薩！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 48. 忍者飛鏢破卷軸 */
  window.LOTTO_PLUGINS.push({
    title: '🥷 忍者飛鏢破卷軸', hint: '選擇一張秘笈卷軸擲出手裡劍！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-chests">${['疾風卷','雷電卷','火焰卷'].map((s,i)=>`<button type="button" class="lp-chest-btn" data-nj="${i}"><span style="font-size:40px">📜</span><span style="font-size:15px;font-weight:700">${s}</span></button>`).join('')}</div>`;
      c.firstElementChild.addEventListener('click', async ev=>{
        const b=ev.target.closest('[data-nj]'); if(!b||busy)return; busy=true; playTone(900,0.06,'square',0.04);
        const all=[...c.querySelectorAll('.lp-chest-btn')]; all.forEach(x=>x.disabled=true); b.classList.add('opened');
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,400))]);
        if(res && (res.ok || res.already)){
          b.innerHTML=`<span style="font-size:36px">💥</span><span style="font-size:20px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
          all.forEach(x=>{if(x!==b)x.classList.add('dim');});
          setMsg(`忍者奧義成功！獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      });
    }
  });

  /* 49. 夜市紙網撈金魚 */
  window.LOTTO_PLUGINS.push({
    title: '🐠 夜市紙網撈金魚', hint: '小心翼翼撈起游來游去的小金魚！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage fish-pond" id="gfStage"><div style="position:absolute;top:52px;left:22%;font-size:34px;animation:lpSwayX 2.4s ease-in-out infinite">🐠</div><div style="position:absolute;bottom:24px;right:24px;font-size:30px;opacity:.6">🐟</div></div><button type="button" class="btn sky sm" id="gfNet">🥢 撈起金魚！</button>`;
      c.querySelector('#gfNet').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(560,0.09);
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,500))]);
        if(res && (res.ok || res.already)){
          c.querySelector('#gfStage').innerHTML=`<div style="font-size:52px;padding-top:46px;animation:lpPop .4s">${res.points>=3?'🐡':'🐠'}</div>`;
          setMsg(`紙網沒破！成功撈起獲得 +${res.points} 分！`); showScoreBanner(c,res.points);
        }
      };
    }
  });

  /* 50. 超人衝破雲霄 */
  window.LOTTO_PLUGINS.push({
    title: '🦸 超人衝破雲霄', hint: '按下「超級起飛！」，看超人飛多高！',
    render(c, fn) {
      let busy=false;
      c.innerHTML=`<div class="lp-stage rocket-stage"><div class="rocket-ship" id="hmShip">🦸</div></div><button type="button" class="btn green sm" id="hmBtn">超級起飛！</button>`;
      c.querySelector('#hmBtn').onclick=async function(){
        if(busy)return; busy=true; this.disabled=true; playTone(320,0.18);
        const [res]=await Promise.all([fn(), new Promise(r=>setTimeout(r,200))]);
        const pts=(res&&res.points)||1;
        c.querySelector('#hmShip').style.transform=`translateY(-${pts>=3?115:(pts===2?82:50)}px) scale(1.15)`;
        await new Promise(r=>setTimeout(r,850)); setMsg(`超人衝破雲霄！獲得 +${pts} 分！`); showScoreBanner(c,pts);
      };
    }
  });
})();
