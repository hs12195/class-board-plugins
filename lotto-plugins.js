/**
 * =====================================================================
 * 教室聯絡簿 - 互動抽獎外掛系統 (lotto-plugins.js)
 * 風格：手繪插畫粗框線風，共 40 款互動抽籤小遊戲（全系列統一大字結果顯示）
 * =====================================================================
 */
(function () {
  if (window.__LOTTO_PLUGINS_LOADED__) return;
  window.__LOTTO_PLUGINS_LOADED__ = true;

  window.LOTTO_PLUGINS = window.LOTTO_PLUGINS || [];

  // 1. 注入統一 CSS 樣式
  if (!document.getElementById('lotto-unified-plugins-style')) {
    const st = document.createElement('style');
    st.id = 'lotto-unified-plugins-style';
    st.textContent = `
      @keyframes lpPop { 0%{transform:scale(.5);opacity:0} 70%{transform:scale(1.12)} 100%{transform:scale(1);opacity:1} }
      @keyframes lpShake { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-8deg)} 75%{transform:rotate(8deg)} }
      @keyframes lpWobble { 0%,100%{transform:rotate(0) scale(1.05)} 25%{transform:rotate(-10deg) scale(1.08)} 50%{transform:rotate(10deg) scale(1.08)} 75%{transform:rotate(-6deg) scale(1.06)} }
      @keyframes lpCapsuleDrop { 0%{transform:translateY(-28px) scale(.4);opacity:0} 60%{transform:translateY(5px) scale(1.15);opacity:1} 100%{transform:translateY(0) scale(1);opacity:1} }
      @keyframes lpDiceRoll { 0%{transform:rotate(0) scale(1)} 25%{transform:rotate(90deg) scale(1.18)} 50%{transform:rotate(180deg) scale(.92)} 75%{transform:rotate(270deg) scale(1.18)} 100%{transform:rotate(360deg) scale(1)} }
      @keyframes lpSwayX { 0%,100%{left:14%} 50%{left:72%} }
      @keyframes lpFlame { 0%,100%{transform:scale(1) rotate(-4deg)} 50%{transform:scale(1.15) rotate(5deg)} }
      @keyframes lpMeteor { 0%{top:12px;right:16px;opacity:1;transform:scale(.7)} 70%{top:105px;right:210px;opacity:1;transform:scale(1.25)} 100%{top:125px;right:245px;opacity:0;transform:scale(.8)} }
      @keyframes lpFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }

      /* 共用舞台框 */
      .lp-stage {
        position:relative; max-width:360px; margin:8px auto 12px; padding:12px;
        border:3px solid #3E3A39; border-radius:18px; box-shadow:4px 4px 0 #3E3A39;
        overflow:hidden; user-select:none;
      }
      .lp-badge-pts {
        display:inline-block; padding:4px 16px; background:#FFF3C4; border:3px solid #3E3A39;
        border-radius:999px; font-size:22px; font-weight:700; color:#D9453D;
        box-shadow:3px 3px 0 #3E3A39; animation:lpPop .35s ease-out;
      }

      /* 全遊戲統一：醒目大字結果橫幅 */
      .lp-final-banner {
        margin:10px auto 6px; padding:8px 22px; display:inline-flex; align-items:center; gap:8px;
        background:#FFF3C4; border:3.5px solid #D9453D; border-radius:999px;
        box-shadow:4px 4px 0 #3E3A39; font-size:26px; font-weight:800; color:#D9453D;
        animation:lpPop .38s cubic-bezier(.3,1.5,.5,1);
      }

      /* 1. 戳戳樂 */
      .poke-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:310px;margin:8px auto 14px;padding:12px;background:#F2A497;border:3px solid #3E3A39;border-radius:20px;box-shadow:4px 4px 0 #3E3A39}
      .poke-cell{aspect-ratio:1/1;border:3px solid #3E3A39;border-radius:14px;background:radial-gradient(circle,#FFFDF5 60%,#F6D27A 100%);box-shadow:2px 2px 0 #3E3A39;font-size:28px;font-weight:700;display:grid;place-items:center;transition:transform .12s}
      .poke-cell:hover:not(:disabled){transform:scale(1.06)}
      .poke-cell.poked{background:#3E3A39;color:#F6D27A;border-style:dashed;border-color:#D9453D;font-size:24px;animation:lpPop .38s}
      .poke-cell.dim{opacity:.45}

      /* 2. 恐龍蛋 */
      .egg-stage{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:380px;margin:10px auto 14px;padding:14px 10px;background:#E9F4E0;border:3px solid #3E3A39;border-radius:20px;box-shadow:4px 4px 0 #3E3A39}
      .egg-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px 6px;border:3px solid #3E3A39;border-radius:18px;background:#FFFEFA;box-shadow:3px 3px 0 #3E3A39;transition:transform .15s}
      .egg-btn:hover:not(:disabled){transform:translateY(-5px)}
      .egg-shell{width:58px;height:70px;border:3px solid #3E3A39;border-radius:50% 50% 45% 45% / 60% 60% 40% 40%;display:grid;place-items:center;font-size:26px;font-weight:700}
      .egg-btn[data-egg="0"] .egg-shell{background:#F6D27A}
      .egg-btn[data-egg="1"] .egg-shell{background:#A8D3E6}
      .egg-btn[data-egg="2"] .egg-shell{background:#F2A497}
      .egg-btn.hatching .egg-shell{animation:lpWobble .55s ease-in-out}
      .egg-btn.hatched{background:#FFFDF5;border-color:#D9453D;transform:scale(1.06)}
      .egg-btn.hatched .egg-shell{background:#FFF3C4;border-style:dashed;border-color:#D9453D;color:#D9453D;font-size:24px;animation:lpPop .4s}
      .egg-btn.dim{opacity:.48}
      .egg-lbl{font-size:16px;font-weight:700}

      /* 3. 扭蛋機 */
      .gacha-machine{width:220px;margin:6px auto 12px;display:flex;flex-direction:column;align-items:center}
      .gacha-globe{width:154px;height:132px;border:3px solid #3E3A39;border-radius:70px 70px 28px 28px;background:radial-gradient(circle at 30% 25%,#FFF,#EBF6FC);box-shadow:4px 4px 0 #3E3A39;position:relative;overflow:hidden}
      .gacha-globe.shake{animation:lpShake .65s ease-in-out}
      .gacha-mini{position:absolute;width:34px;height:34px;border-radius:50%;border:2.5px solid #3E3A39}
      .gacha-base{width:170px;height:78px;margin-top:-6px;background:#F2A497;border:3px solid #3E3A39;border-radius:16px;box-shadow:4px 4px 0 #3E3A39;display:flex;align-items:center;justify-content:space-around;padding:0 12px}
      .gacha-knob{width:46px;height:46px;border-radius:50%;background:#F6D27A;border:3px solid #3E3A39;box-shadow:2px 2px 0 #3E3A39;font-weight:700;font-size:14px;display:grid;place-items:center;transition:transform .4s}
      .gacha-knob.turned{transform:rotate(180deg)}
      .gacha-exit{width:56px;height:52px;background:#3E3A39;border-radius:12px;display:grid;place-items:center}
      .gacha-cap{width:46px;height:46px;border-radius:50%;border:2.5px solid #3E3A39;background:linear-gradient(135deg,#F6D27A 50%,#A8D3E6 50%);font-weight:700;font-size:18px;color:#D9453D;display:grid;place-items:center;animation:lpCapsuleDrop .45s ease-out}

      /* 4. 爬格子 */
      .ladder-box{max-width:340px;margin:8px auto 12px;padding:12px;background:#FFF7E6;border:3px solid #3E3A39;border-radius:18px;box-shadow:4px 4px 0 #3E3A39}
      .ladder-top,.ladder-bot{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .ladder-top{margin-bottom:6px}.ladder-bot{margin-top:6px}
      .ladder-start{padding:6px;border:2.5px solid #3E3A39;border-radius:12px;background:#A8D3E6;font-weight:700;font-size:17px}
      .ladder-start.on{background:#F6D27A;border-color:#D9453D;transform:scale(1.06)}
      .ladder-svg{width:100%;height:110px;display:block}
      .ladder-end{padding:6px;border:2.5px solid #3E3A39;border-radius:12px;background:#FFFEFA;font-weight:700;font-size:19px}
      .ladder-end.win{background:#FFF3C4;border-color:#D9453D;color:#D9453D;animation:lpPop .35s}

      /* 5. 下樓梯 */
      .stairs-stage{height:185px;background:#EBF6FC}
      .stair-step{position:absolute;width:82px;height:18px;background:#B9DAA5;border:2.5px solid #3E3A39;border-radius:8px;box-shadow:2px 2px 0 #3E3A39}
      .stair-walker{position:absolute;font-size:30px;transition:all .26s cubic-bezier(.3,1.5,.5,1);z-index:2}
      .stair-chest{position:absolute;right:20px;bottom:14px;padding:4px 10px;background:#F6D27A;border:2.5px solid #3E3A39;border-radius:12px;font-weight:700;font-size:18px}

      /* 6. 丟瓶子 */
      .bottle-stage{background:#FDEBE6;padding:14px 10px}
      .bottle-row{display:flex;justify-content:center;gap:14px;margin-bottom:14px;min-height:74px;align-items:flex-end}
      .milk-bottle{width:46px;height:66px;border:3px solid #3E3A39;border-radius:14px 14px 8px 8px;background:#FFFEFA;box-shadow:2px 2px 0 #3E3A39;display:grid;place-items:center;font-weight:700;font-size:18px;transition:transform .45s ease-out,opacity .45s}
      .milk-bottle.fall-l{transform:translate(-18px,10px) rotate(-75deg);opacity:.45;background:#F6D27A}
      .milk-bottle.fall-r{transform:translate(18px,10px) rotate(75deg);opacity:.45;background:#F6D27A}

      /* 7. 保齡球 */
      .bowl-lane{height:185px;background:#FFF3D1;display:flex;flex-direction:column;justify-content:space-between;align-items:center}
      .bowl-pins{display:flex;gap:12px;margin-top:6px}
      .bpin{width:28px;height:48px;background:#FFF;border:2.5px solid #3E3A39;border-radius:12px 12px 8px 8px;position:relative;transition:transform .4s ease-out,opacity .4s}
      .bpin::after{content:'';position:absolute;top:12px;left:0;right:0;height:5px;background:#D9453D}
      .bpin.knock-l{transform:translate(-14px,-10px) rotate(-82deg);opacity:.38}
      .bpin.knock-r{transform:translate(14px,-10px) rotate(82deg);opacity:.38}
      .bowl-ball{width:46px;height:46px;border-radius:50%;background:#14456A;border:3px solid #3E3A39;color:#FFF;display:grid;place-items:center;font-size:20px;transition:transform .55s ease-in}

      /* 8. 擲骰子 */
      .dice-stage{height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;margin:8px auto 12px}
      .dice-cube{width:92px;height:92px;background:#FFFEFA;border:4px solid #3E3A39;border-radius:20px;box-shadow:5px 5px 0 #3E3A39;display:grid;place-items:center;font-size:44px;font-weight:700;color:#D9453D}
      .dice-cube.rolling{animation:lpDiceRoll .65s linear infinite}

      /* 9. 賽馬 */
      .horse-track{background:#E9F4E0;padding:10px 12px}
      .horse-lane{position:relative;height:44px;border-bottom:2px dashed rgba(62,58,57,.35);display:flex;align-items:center}
      .horse-lane:last-child{border-bottom:0}
      .horse-finish{position:absolute;right:26px;top:2px;bottom:2px;width:6px;background:repeating-linear-gradient(0deg,#3E3A39 0 6px,#FFF 6px 12px)}
      .horse-runner{position:absolute;left:6px;font-size:28px;transition:left 1.1s cubic-bezier(.25,.8,.35,1);transform:scaleX(-1)}
      .horse-btns{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:360px;margin:0 auto}

      /* 10. 賽車 */
      .car-track{height:130px;background:#EAECEF;display:flex;flex-direction:column;justify-content:center}
      .car-road{position:relative;height:58px;background:#555;border-top:3px solid #3E3A39;border-bottom:3px solid #3E3A39;display:flex;align-items:center}
      .car-stripe{position:absolute;left:0;right:0;height:4px;background:repeating-linear-gradient(90deg,#FFF 0 18px,transparent 18px 34px)}
      .car-goal{position:absolute;right:18px;top:0;bottom:0;width:14px;background:repeating-conic-gradient(#3E3A39 0% 25%,#FFF 0% 50%) 50% / 10px 10px;border-left:2px solid #3E3A39}
      .race-car{position:absolute;left:12px;font-size:34px;transition:left .85s cubic-bezier(.4,0,.2,1);transform:scaleX(-1);z-index:2}
      .car-flag{position:absolute;top:10px;left:50%;transform:translateX(-50%);padding:3px 12px;background:#F6D27A;border:2.5px solid #3E3A39;border-radius:999px;font-weight:700;font-size:19px;color:#D9453D;animation:lpPop .35s;white-space:nowrap}

      /* 11. 充氣爆氣球 */
      .balloon-stage{height:185px;background:#EBF6FC;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px}
      .big-balloon{width:54px;height:64px;background:#F2A497;border:3px solid #3E3A39;border-radius:50% 50% 48% 48% / 55% 55% 45% 45%;display:grid;place-items:center;font-weight:700;font-size:20px;box-shadow:inset -6px -6px 0 rgba(62,58,57,.12);transition:transform .2s cubic-bezier(.3,1.6,.5,1);margin-bottom:18px}
      .big-balloon.boom{background:#FFF3C4;border-style:dashed;border-color:#D9453D;color:#D9453D;font-size:24px;transform:scale(1.45)!important;animation:lpPop .35s}

      /* 12. 籃子接星星 */
      .catch-stage{height:185px;background:#14456A}
      .fall-star{position:absolute;top:12px;left:50%;transform:translateX(-50%);font-size:34px;transition:top .5s ease-in,left .5s ease-in,transform .5s}
      .catch-basket{position:absolute;bottom:14px;left:14%;width:82px;height:42px;background:#F6D27A;border:3px solid #3E3A39;border-radius:8px 8px 22px 22px;display:grid;place-items:center;font-weight:700;font-size:16px;animation:lpSwayX 2.1s ease-in-out infinite}
      .catch-basket.paused{animation-play-state:paused;background:#FFF3C4;color:#D9453D;font-size:19px}

      /* 13. 吹蠟燭 */
      .cake-stage{height:185px;background:#FFF7E6;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:16px}
      .candles-row{display:flex;gap:22px;margin-bottom:-2px;z-index:2}
      .candle-item{display:flex;flex-direction:column;align-items:center}
      .flame{font-size:22px;animation:lpFlame .5s ease-in-out infinite;transition:opacity .3s,transform .3s}
      .flame.out{opacity:0;transform:translateX(18px) scale(.3)}
      .candle-stick{width:12px;height:34px;background:#A8D3E6;border:2.5px solid #3E3A39;border-radius:4px}
      .cake-body{width:190px;height:66px;background:#F2A497;border:3px solid #3E3A39;border-radius:16px 16px 10px 10px;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-size:22px;font-weight:700;color:#FFFEFA}

      /* 14. 流星許願 */
      .wish-sky{height:180px;background:linear-gradient(180deg,#14456A,#2B6CB0);display:flex;align-items:center;justify-content:center}
      .shooting-star{position:absolute;top:16px;right:24px;font-size:34px;pointer-events:none}
      .shooting-star.fly{animation:lpMeteor .85s ease-out forwards}

      /* 15. 開寶箱 */
      .lp-chests{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:390px;margin:12px auto 14px}
      .lp-chest-btn{border:3px solid #3E3A39;border-radius:18px;background:#FFF7E6;box-shadow:4px 4px 0 #3E3A39;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .14s,background .2s}
      .lp-chest-btn:hover:not(:disabled){transform:translateY(-5px);background:#FFF1C9}
      .lp-chest-btn.opened{background:#FFFDF5;border-color:#D9453D;transform:scale(1.06)}
      .lp-chest-btn.dim{opacity:.5;background:#EFECE6}

      /* 16. 打地鼠 */
      .lp-mole-stage{max-width:370px;margin:10px auto 14px;padding:14px 12px;background:#E9F4E0;border:3px solid #3E3A39;border-radius:20px;box-shadow:4px 4px 0 #3E3A39;display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
      .lp-hole-btn{position:relative;height:84px;border:3px solid #3E3A39;border-radius:18px;background:#B9DAA5;box-shadow:3px 3px 0 #3E3A39;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:6px}
      .lp-hole-pit{width:78%;height:22px;background:#5A4636;border:2.5px solid #3E3A39;border-radius:50%}
      .lp-mole-critter{position:absolute;bottom:14px;font-size:38px;line-height:1;transition:transform .18s cubic-bezier(.3,1.5,.5,1);transform:translateY(46px)}
      .lp-hole-btn.up .lp-mole-critter{transform:translateY(0)}
      .lp-hole-btn.bonked{background:#FFF3C4;border-color:#D9453D}
      .lp-hole-btn.dim{opacity:.5}
      .lp-mole-pts{position:absolute;top:6px;right:8px;background:#F6D27A;border:2px solid #3E3A39;border-radius:10px;padding:1px 7px;font-size:17px;font-weight:700;color:#D9453D}

      /* 17. 夾娃娃機 */
      .lp-claw-box{height:195px;background:linear-gradient(180deg,#EBF6FC 0%,#FFFDF8 72%,#F2A497 72%,#F2A497 100%)}
      .lp-claw-rail{position:absolute;top:14px;left:10px;right:10px;height:8px;background:#F6D27A;border:2.5px solid #3E3A39;border-radius:999px}
      .lp-claw-rig{position:absolute;top:18px;left:14%;width:44px;display:flex;flex-direction:column;align-items:center;animation:lpSwayX 2.2s ease-in-out infinite}
      .lp-claw-rig.paused{animation-play-state:paused}
      .lp-claw-cable{width:6px;height:24px;background:#3E3A39;transition:height .5s ease-in-out}
      .lp-claw-prize{margin-top:-4px;width:44px;height:44px;border-radius:50%;border:3px solid #3E3A39;background:#F6D27A;box-shadow:2px 2px 0 #3E3A39;display:grid;place-items:center;font-size:18px;font-weight:700;color:#D9453D;animation:lpPop .35s ease-out}

      /* 23. 投籃機 */
      .hoop-stage{height:195px;background:#FFF7E6}
      .hoop-rig{position:absolute;top:16px;left:14%;width:68px;display:flex;flex-direction:column;align-items:center;animation:lpSwayX 2.1s ease-in-out infinite}
      .hoop-rig.paused{animation-play-state:paused}
      .hoop-board{width:64px;height:40px;background:#FFF;border:3px solid #3E3A39;border-radius:8px;display:grid;place-items:center}
      .hoop-sq{width:28px;height:18px;border:2.5px solid #D9453D}
      .hoop-rim{width:46px;height:8px;background:#D9453D;border:2px solid #3E3A39;border-radius:4px;margin-top:-4px;z-index:2}
      .hoop-net{width:38px;height:22px;border:2.5px dashed #3E3A39;border-top:0;border-radius:0 0 10px 10px;background:rgba(255,255,255,.6)}
      .bball{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-size:34px;transition:all .55s cubic-bezier(.25,.9,.35,1)}

      /* 24. 釣魚 */
      .fish-pond{height:185px;background:linear-gradient(180deg,#EBF6FC 0 42%,#A8D3E6 42% 100%)}
      .fish-bobber{position:absolute;top:64px;left:50%;transform:translateX(-50%);font-size:28px;transition:top .25s}
      .fish-bobber.bite{top:78px;animation:lpShake .3s infinite}
      .fish-catch{position:absolute;top:36px;left:50%;transform:translateX(-50%);font-size:44px;animation:lpPop .4s}

      /* 25. 射箭靶 */
      .arch-stage{height:185px;background:#E9F4E0;display:flex;align-items:center;justify-content:center}
      .arch-target{width:128px;height:128px;border-radius:50%;border:3px solid #3E3A39;background:radial-gradient(circle,#D9453D 0 22%,#F6D27A 22% 48%,#A8D3E6 48% 74%,#FFF 74% 100%);box-shadow:4px 4px 0 #3E3A39;position:relative;animation:lpFloat 1.6s ease-in-out infinite}
      .arch-target.paused{animation-play-state:paused}
      .arch-arrow{position:absolute;font-size:32px;transition:all .35s ease-out}

      /* 26. 大力士槌 */
      .hammer-stage{height:190px;background:#FDEBE6;display:flex;align-items:flex-end;justify-content:center;gap:24px;padding-bottom:16px}
      .tower-bar{width:34px;height:132px;background:#FFF;border:3px solid #3E3A39;border-radius:17px;position:relative;overflow:hidden;display:flex;align-items:flex-end}
      .tower-fill{width:100%;height:12%;background:linear-gradient(0deg,#F6D27A,#D9453D);transition:height .6s cubic-bezier(.2,1.2,.4,1)}
      .tower-bell{position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-size:26px}

      /* 27. 青蛙跳荷葉 */
      .frog-pond{height:180px;background:#A8D3E6}
      .lily-pad{position:absolute;width:64px;height:28px;background:#B9DAA5;border:3px solid #3E3A39;border-radius:50%}
      .frog-char{position:absolute;font-size:32px;transition:all .3s cubic-bezier(.3,1.5,.5,1);z-index:2}

      /* 28. 塔羅翻牌 */
      .tarot-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:360px;margin:10px auto 14px}
      .tarot-card{height:126px;border:3px solid #3E3A39;border-radius:16px;background:linear-gradient(135deg,#14456A,#2B6CB0);color:#F6D27A;box-shadow:4px 4px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;transition:transform .2s}
      .tarot-card:hover:not(:disabled){transform:translateY(-6px)}
      .tarot-card.flipped{background:#FFFDF5;color:#3E3A39;border-color:#D9453D;transform:scale(1.06)}
      .tarot-card.dim{opacity:.55;background:#EFECE6;color:#3E3A39}

      /* 29. 飛碟抓牛 */
      .ufo-stage{height:185px;background:linear-gradient(180deg,#14456A 0 74%,#B9DAA5 74% 100%)}
      .ufo-ship{position:absolute;top:16px;left:14%;font-size:40px;animation:lpSwayX 2.2s ease-in-out infinite;z-index:3}
      .ufo-ship.paused{animation-play-state:paused}
      .ufo-beam{position:absolute;top:48px;width:54px;height:0;background:linear-gradient(180deg,rgba(246,210,122,.75),rgba(246,210,122,.15));clip-path:polygon(25% 0,75% 0,100% 100%,0 100%);transition:height .35s;z-index:2}
      .ufo-cow{position:absolute;bottom:18px;font-size:32px;transition:bottom .5s ease-in,transform .5s}

      /* 30. 魔法藥水 */
      .potion-stage{height:185px;background:#F3E8FF;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:12px}
      .potion-ing{display:flex;gap:12px}
      .ing-btn{padding:6px 12px;border:2.5px solid #3E3A39;border-radius:12px;background:#FFF;font-size:20px;box-shadow:2px 2px 0 #3E3A39}
      .ing-btn:disabled{opacity:.4}
      .cauldron{width:110px;height:74px;background:#3E3A39;border-radius:16px 16px 46px 46px;color:#F6D27A;display:grid;place-items:center;font-size:22px;font-weight:700;position:relative}

      /* 31. 冰山鑿寶石 */
      .ice-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:330px;margin:10px auto 14px;padding:12px;background:#D6F0FA;border:3px solid #3E3A39;border-radius:18px;box-shadow:4px 4px 0 #3E3A39}
      .ice-block{height:82px;border:3px solid #3E3A39;border-radius:14px;background:linear-gradient(135deg,#FFFFFF 0 45%,#A8D3E6 100%);box-shadow:3px 3px 0 #3E3A39;font-size:28px;font-weight:700;display:grid;place-items:center;transition:transform .14s}
      .ice-block:hover:not(:disabled){transform:scale(1.06)}
      .ice-block.cracked{background:#FFF3C4;border-color:#D9453D;color:#D9453D;font-size:20px;animation:lpPop .35s}
      .ice-block.dim{opacity:.48}

      /* 32. 甜甜圈轉轉樂 */
      .donut-stage{height:185px;background:#FDEBE6;display:flex;align-items:center;justify-content:center}
      .donut-ring{width:136px;height:136px;border-radius:50%;border:3.5px solid #3E3A39;background:conic-gradient(#F2A497 0 90deg,#F6D27A 90deg 180deg,#A8D3E6 180deg 270deg,#B9DAA5 270deg 360deg);box-shadow:4px 4px 0 #3E3A39;display:grid;place-items:center;transition:transform 1.3s cubic-bezier(.15,.85,.25,1)}
      .donut-hole{width:54px;height:54px;border-radius:50%;background:#FDEBE6;border:3px solid #3E3A39;display:grid;place-items:center;font-weight:700;font-size:18px;color:#D9453D}

      /* 33. 深海潛水尋寶 */
      .diver-sea{height:185px;background:linear-gradient(180deg,#7CC4E4 0 50%,#14456A 50% 100%)}
      .diver-char{position:absolute;top:16px;left:38px;font-size:34px;transition:all .7s ease-in-out;z-index:2}
      .diver-pearl{position:absolute;bottom:20px;right:42px;padding:4px 12px;background:#FFFDF5;border:3px solid #3E3A39;border-radius:999px;font-size:22px;font-weight:700}

      /* 34. 幸運餅乾敲開 */
      .cookie-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:360px;margin:12px auto 14px}
      .cookie-btn{padding:14px 6px;border:3px solid #3E3A39;border-radius:18px;background:#FFF7E6;box-shadow:4px 4px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .15s}
      .cookie-btn:hover:not(:disabled){transform:translateY(-5px);background:#FFF1C9}
      .cookie-btn.open{background:#FFF3C4;border-color:#D9453D;transform:scale(1.06)}
      .cookie-btn.dim{opacity:.5}

      /* 35. 彈珠台大冒險 */
      .pinball-box{height:190px;background:#FFF7E6}
      .pb-ball{position:absolute;top:14px;left:50%;transform:translateX(-50%);width:26px;height:26px;border-radius:50%;background:#D9453D;border:2.5px solid #3E3A39;transition:all .26s ease-in-out;z-index:2}
      .pb-slots{position:absolute;bottom:10px;left:12px;right:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
      .pb-slot{padding:5px;border:2.5px solid #3E3A39;border-radius:10px;background:#FFFEFA;font-weight:700;font-size:17px}
      .pb-slot.win{background:#F6D27A;border-color:#D9453D;color:#D9453D;animation:lpPop .35s}

      /* 36. 快樂小農夫澆水 */
      .plant-stage{height:185px;background:#E9F4E0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px}
      .plant-bud{font-size:34px;margin-bottom:-4px;transition:transform .28s cubic-bezier(.3,1.6,.5,1)}
      .plant-pot{width:96px;height:52px;background:#D97B54;border:3px solid #3E3A39;border-radius:8px 8px 22px 22px;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-weight:700;color:#FFFDF5;font-size:16px}

      /* 37. 忍者手裏劍 */
      .ninja-stage{height:180px;background:#2D3142;display:flex;align-items:center;justify-content:space-between;padding:0 24px}
      .ninja-star{font-size:36px;transition:transform .5s cubic-bezier(.3,1.2,.4,1)}
      .ninja-scroll{width:76px;height:96px;background:#F6D27A;border:3px solid #3E3A39;border-radius:12px;display:grid;place-items:center;font-size:28px;font-weight:700;color:#D9453D}

      /* 38. 甜點蛋糕裝飾 */
      .cupcake-stage{height:185px;background:#FFF3D1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
      .cupcake-top{min-height:38px;font-size:32px;animation:lpPop .3s}
      .cupcake-base{width:110px;height:66px;background:#F2A497;border:3px solid #3E3A39;border-radius:14px 14px 26px 26px;box-shadow:3px 3px 0 #3E3A39;display:grid;place-items:center;font-weight:700;font-size:18px;color:#FFFDF5}

      /* 39. 恐龍腳印追蹤 */
      .dino-map{height:180px;background:#F5E6CC}
      .dino-step{position:absolute;font-size:26px;opacity:.3;transition:opacity .25s,transform .25s}
      .dino-step.lit{opacity:1;transform:scale(1.2)}
      .dino-nest{position:absolute;right:20px;top:24px;padding:6px 12px;background:#B9DAA5;border:3px solid #3E3A39;border-radius:14px;font-weight:700;font-size:18px}

      /* 40. 幸運摩天輪 */
      .ferris-stage{height:195px;background:#EBF6FC;display:flex;align-items:center;justify-content:center}
      .ferris-wheel{position:relative;width:144px;height:144px;border-radius:50%;border:4px solid #3E3A39;background:rgba(255,255,255,.65);transition:transform 1.4s cubic-bezier(.15,.85,.25,1)}
      .ferris-car{position:absolute;width:34px;height:34px;border-radius:50%;border:2.5px solid #3E3A39;display:grid;place-items:center;font-size:16px;font-weight:700}
      .ferris-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);padding:4px 12px;background:#FFF3C4;border:3px solid #3E3A39;border-radius:999px;font-weight:700;font-size:18px;color:#D9453D;z-index:2}
    `;
    document.head.appendChild(st);
  }

  const setMsg = (txt) => {
    const el = document.getElementById('lottoMsg');
    if (el) el.textContent = txt;
  };

  // 全遊戲統一：在遊戲容器最下方顯示超大字結果橫幅，確保全班一眼看清得分
  const showScoreBanner = (container, pts, label = '恭喜獲得') => {
    if (!container || container.querySelector('.lp-final-banner')) return;
    container.insertAdjacentHTML(
      'beforeend',
      `<div style="text-align:center"><div class="lp-final-banner">🎉 ${label} +${pts} 分！</div></div>`
    );
  };

  /* ===================================================================
   * 1. 🧧 懷舊童玩戳戳樂
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🧧 懷舊童玩戳戳樂',
    hint: '選一個喜歡的格子用力戳下去吧！',
    render(container, claimPointsFn) {
      const covers = ['⭐', '🍀', '🎈', '🎁', '🌈', '🍎', '🚀', '🐱', '👑'];
      let busy = false;
      container.innerHTML = `<div class="poke-grid">${covers.map((ic, idx) => `<button type="button" class="poke-cell" data-poke="${idx}">${ic}</button>`).join('')}</div>`;
      container.querySelector('.poke-grid').addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-poke]');
        if (!btn || busy) return;
        busy = true;
        const allCells = [...container.querySelectorAll('.poke-cell')];
        allCells.forEach(c => c.disabled = true);
        btn.classList.add('poked');
        btn.textContent = '💥';
        setMsg('啵！戳破紙張，看看裡面藏了幾分…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 500))]);
          if (res && (res.ok || res.already)) {
            btn.textContent = `+${res.points}分`;
            allCells.forEach(c => { if (c !== btn) c.classList.add('dim'); });
            setMsg(`戳中幸運格！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          allCells.forEach(c => { c.disabled = false; c.classList.remove('poked'); });
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 2. 🥚 幸運恐龍蛋孵化
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🥚 幸運恐龍蛋孵化',
    hint: '選一顆恐龍蛋輕輕敲開，看看會孵出幾分寶貝！',
    render(container, claimPointsFn) {
      const eggs = [{ name: '黃金蛋', spot: '✨' }, { name: '晴空蛋', spot: '☁️' }, { name: '珊瑚蛋', spot: '🌸' }];
      let busy = false;
      container.innerHTML = `<div class="egg-stage">${eggs.map((eg, i) => `<button type="button" class="egg-btn" data-egg="${i}"><div class="egg-shell">${eg.spot}</div><span class="egg-lbl">${eg.name}</span></button>`).join('')}</div>`;
      container.querySelector('.egg-stage').addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-egg]');
        if (!btn || busy) return;
        busy = true;
        const pickedIdx = +btn.dataset.egg;
        const allBtns = [...container.querySelectorAll('.egg-btn')];
        allBtns.forEach(b => b.disabled = true);
        btn.classList.add('hatching');
        setMsg('喀啦喀啦…恐龍蛋正在搖晃孵化中！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 600))]);
          btn.classList.remove('hatching');
          if (res && (res.ok || res.already)) {
            const dinos = { 1: '🦕', 2: '🦖', 3: '🐉' };
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            allBtns.forEach((b, idx) => {
              const shell = b.querySelector('.egg-shell');
              const lbl = b.querySelector('.egg-lbl');
              if (idx === pickedIdx) {
                b.classList.add('hatched');
                shell.textContent = dinos[res.points] || '🦖';
                lbl.innerHTML = `<span style="color:#D9453D">+${res.points} 分</span>`;
              } else {
                const p = others[oi++];
                b.classList.add('dim');
                shell.textContent = dinos[p] || '🦕';
                lbl.textContent = `+${p} 分`;
              }
            });
            setMsg(`恐龍寶寶破殼而出！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          btn.classList.remove('hatching');
          setMsg(e.message || '發生錯誤');
          allBtns.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 3. 🔮 幸運扭蛋機
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🔮 幸運扭蛋機',
    hint: '轉動黃色旋鈕，看看會掉出哪顆幸運扭蛋！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="gacha-machine">
          <div class="gacha-globe" id="gGlobe">
            <div class="gacha-mini" style="bottom:8px;left:22px;background:#F6D27A"></div>
            <div class="gacha-mini" style="bottom:12px;left:58px;background:#A8D3E6"></div>
            <div class="gacha-mini" style="bottom:8px;right:24px;background:#B9DAA5"></div>
            <div class="gacha-mini" style="bottom:36px;left:40px;background:#F2A497"></div>
            <div class="gacha-mini" style="bottom:34px;right:40px;background:#FFF"></div>
          </div>
          <div class="gacha-base">
            <button type="button" class="gacha-knob" id="gKnob">轉動</button>
            <div class="gacha-exit" id="gExit"></div>
          </div>
        </div>
      `;
      container.querySelector('#gKnob').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        this.classList.add('turned');
        container.querySelector('#gGlobe').classList.add('shake');
        setMsg('喀啦喀啦…扭蛋正在滾下來！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 650))]);
          container.querySelector('#gGlobe').classList.remove('shake');
          if (res && (res.ok || res.already)) {
            container.querySelector('#gExit').innerHTML = `<div class="gacha-cap">+${res.points}</div>`;
            setMsg(`掉出幸運扭蛋！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 4. 🪜 幸運爬格子
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🪜 幸運爬格子',
    hint: '選擇一條起點路線，順著橫線爬向終點寶箱！',
    render(container, claimPointsFn) {
      let busy = false;
      const route = {
        map: [2, 1, 0],
        paths: [
          'M45,5 V35 H155 V55 H265 V105',
          'M155,5 V35 H45 V75 H155 V105',
          'M265,5 V55 H155 V75 H45 V105'
        ]
      };
      container.innerHTML = `
        <div class="ladder-box">
          <div class="ladder-top">
            <button type="button" class="ladder-start" data-ls="0">路線 A</button>
            <button type="button" class="ladder-start" data-ls="1">路線 B</button>
            <button type="button" class="ladder-start" data-ls="2">路線 C</button>
          </div>
          <svg class="ladder-svg" viewBox="0 0 310 110">
            <line x1="45" y1="5" x2="45" y2="105" stroke="#3E3A39" stroke-width="4" stroke-linecap="round"/>
            <line x1="155" y1="5" x2="155" y2="105" stroke="#3E3A39" stroke-width="4" stroke-linecap="round"/>
            <line x1="265" y1="5" x2="265" y2="105" stroke="#3E3A39" stroke-width="4" stroke-linecap="round"/>
            <line x1="45" y1="35" x2="155" y2="35" stroke="#3E3A39" stroke-width="4"/>
            <line x1="155" y1="55" x2="265" y2="55" stroke="#3E3A39" stroke-width="4"/>
            <line x1="45" y1="75" x2="155" y2="75" stroke="#3E3A39" stroke-width="4"/>
            <path id="lTrace" d="" fill="none" stroke="#D9453D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <div class="ladder-bot">
            <div class="ladder-end" id="le0">？</div>
            <div class="ladder-end" id="le1">？</div>
            <div class="ladder-end" id="le2">？</div>
          </div>
        </div>
      `;
      container.querySelector('.ladder-top').addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-ls]');
        if (!btn || busy) return;
        busy = true;
        const startIdx = +btn.dataset.ls;
        container.querySelectorAll('.ladder-start').forEach(b => b.disabled = true);
        btn.classList.add('on');
        container.querySelector('#lTrace').setAttribute('d', route.paths[startIdx]);
        setMsg('順著梯子往下爬囉…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 550))]);
          if (res && (res.ok || res.already)) {
            const endIdx = route.map[startIdx];
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            [0, 1, 2].forEach(i => {
              const el = container.querySelector('#le' + i);
              if (i === endIdx) { el.classList.add('win'); el.textContent = `+${res.points} 分`; }
              else { el.textContent = `+${others[oi++]} 分`; }
            });
            setMsg(`順利抵達終點！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 5. 🏃 勇士下樓梯
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🏃 勇士下樓梯',
    hint: '點擊「開始下樓梯」，一路跳到底層打開寶箱！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage stairs-stage">
          <div class="stair-step" style="top:38px;left:22px"></div>
          <div class="stair-step" style="top:84px;left:95px"></div>
          <div class="stair-step" style="top:130px;left:168px"></div>
          <div class="stair-walker" id="sWalker" style="top:4px;left:45px">🧒</div>
          <div class="stair-chest" id="sChest">🎁 寶箱</div>
        </div>
        <button type="button" class="btn green sm" id="stairGo">一路往下跳！ 🏃</button>
      `;
      container.querySelector('#stairGo').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const walker = container.querySelector('#sWalker');
        setMsg('咚！咚！咚！勇敢往下跳樓梯…');
        const steps = [{ top: '50px', left: '118px' }, { top: '96px', left: '190px' }, { top: '136px', left: '235px' }];
        const apiPromise = claimPointsFn();
        for (const pos of steps) {
          await new Promise(r => setTimeout(r, 240));
          walker.style.top = pos.top;
          walker.style.left = pos.left;
        }
        try {
          const res = await apiPromise;
          if (res && (res.ok || res.already)) {
            const chest = container.querySelector('#sChest');
            chest.style.background = '#FFF3C4';
            chest.style.color = '#D9453D';
            chest.textContent = `🎉 +${res.points} 分`;
            setMsg(`成功打開底層寶箱！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 6. 🍼 夜市丟沙包砸瓶子
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🍼 夜市丟沙包砸瓶子',
    hint: '砸倒幾瓶牛奶罐就得幾分，用力丟出沙包！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage bottle-stage">
          <div class="bottle-row">
            <div class="milk-bottle" id="mb0">🥛</div>
            <div class="milk-bottle" id="mb1">🥛</div>
            <div class="milk-bottle" id="mb2">🥛</div>
          </div>
          <button type="button" class="btn green sm" id="throwBag">丟出沙包！ 🥎</button>
        </div>
      `;
      container.querySelector('#throwBag').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        setMsg('咻——沙包飛向牛奶瓶！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const knockCount = Math.min(3, Math.max(1, res.points));
            for (let i = 0; i < knockCount; i++) {
              const b = container.querySelector('#mb' + i);
              b.classList.add(i % 2 === 0 ? 'fall-l' : 'fall-r');
              b.textContent = '💥';
            }
            setMsg(`砸倒了 ${knockCount} 瓶牛奶罐！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 7. 🎳 幸運保齡球
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎳 幸運保齡球',
    hint: '球路越靠近紅心撞倒越多瓶！全倒可得 +3 分！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage bowl-lane">
          <div class="bowl-pins">
            <div class="bpin" id="bp0"></div>
            <div class="bpin" id="bp1"></div>
            <div class="bpin" id="bp2"></div>
            <div class="bpin" id="bp3"></div>
            <div class="bpin" id="bp4"></div>
          </div>
          <div class="bowl-ball" id="bBall">🎳</div>
        </div>
        <button type="button" class="btn green sm" id="rollBowl">滾出保齡球！ 🎳</button>
      `;
      container.querySelector('#rollBowl').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const ball = container.querySelector('#bBall');
        setMsg('咕嚕嚕嚕…保齡球衝向球瓶！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 200))]);
          const pts = (res && res.points) || 1;
          let offsetX = 0, knockedIdx = [0, 1, 2, 3, 4], statusTxt = `STRIKE！正中紅心全倒，獲得 +${pts} 分！`;
          if (pts === 2) {
            offsetX = 24;
            knockedIdx = [2, 3, 4];
            statusTxt = `球路微偏右，撞倒 3 支球瓶，獲得 +${pts} 分！`;
          } else if (pts === 1) {
            offsetX = -48;
            knockedIdx = [0, 1];
            statusTxt = `球路偏左擦邊，撞倒 2 支球瓶，獲得 +${pts} 分！`;
          }
          ball.style.transform = `translate(${offsetX}px, -108px) scale(.75)`;
          await new Promise(r => setTimeout(r, 450));
          knockedIdx.forEach(i => {
            container.querySelector('#bp' + i).classList.add(i <= 2 ? 'knock-l' : 'knock-r');
          });
          setMsg(statusTxt);
          showScoreBanner(container, pts);
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 8. 🎲 幸運大骰子
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎲 幸運大骰子',
    hint: '點擊「擲出骰子」，看看骰出幾分幸運點數！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="dice-stage"><div class="dice-cube" id="dCube">🎲</div></div>
        <button type="button" class="btn green sm" id="rollDice">擲出大骰子！ 🎲</button>
      `;
      container.querySelector('#rollDice').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const cube = container.querySelector('#dCube');
        cube.classList.add('rolling');
        setMsg('骰子在空中翻滾中…');
        const faces = ['+1', '+2', '+3', '⭐'];
        let idx = 0;
        const iv = setInterval(() => { cube.textContent = faces[idx++ % faces.length]; }, 90);
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 700))]);
          clearInterval(iv);
          cube.classList.remove('rolling');
          if (res && (res.ok || res.already)) {
            cube.textContent = `+${res.points}`;
            setMsg(`擲出了幸運點數 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          clearInterval(iv);
          cube.classList.remove('rolling');
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 9. 🐎 草原趣味賽馬
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🐎 草原趣味賽馬',
    hint: '選一匹你最看好的小馬應援，看看牠能跑第幾名！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage horse-track">
          <div class="horse-lane"><span class="horse-runner" id="hr0">🐎</span><div class="horse-finish"></div></div>
          <div class="horse-lane"><span class="horse-runner" id="hr1">🦄</span><div class="horse-finish"></div></div>
          <div class="horse-lane"><span class="horse-runner" id="hr2">🦓</span><div class="horse-finish"></div></div>
        </div>
        <div class="horse-btns">
          <button type="button" class="btn sm" data-horse="0">1號 駿馬</button>
          <button type="button" class="btn sm sky" data-horse="1">2號 獨角獸</button>
          <button type="button" class="btn sm coral" data-horse="2">3號 斑馬</button>
        </div>
      `;
      container.querySelector('.horse-btns').addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-horse]');
        if (!btn || busy) return;
        busy = true;
        const pick = +btn.dataset.horse;
        container.querySelectorAll('[data-horse]').forEach(b => b.disabled = true);
        setMsg('砰！起跑槍響，全速衝向終點線…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 150))]);
          const pts = (res && res.points) || 1;
          const myDist = pts >= 3 ? 280 : (pts === 2 ? 245 : 210);
          const otherDists = pts >= 3 ? [235, 210] : (pts === 2 ? [280, 210] : [280, 250]);
          let oi = 0;
          [0, 1, 2].forEach(i => {
            container.querySelector('#hr' + i).style.left = (i === pick ? myDist : otherDists[oi++]) + 'px';
          });
          await new Promise(r => setTimeout(r, 1050));
          if (res && (res.ok || res.already)) {
            btn.textContent = `🏆 +${res.points}分`;
            setMsg(`比賽結束！你的小馬贏得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 10. 🏎️ 極速賽車大賽
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🏎️ 極速賽車大賽',
    hint: '點擊「踩油門衝刺！」，衝過終點線領取獎勵！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage car-track">
          <div id="carFlag" class="car-flag" style="display:none"></div>
          <div class="car-road">
            <div class="car-stripe"></div>
            <div class="race-car" id="raceCar">🏎️</div>
            <div class="car-goal"></div>
          </div>
        </div>
        <button type="button" class="btn green sm" id="gasBtn">踩油門衝刺！ 🏁</button>
      `;
      container.querySelector('#gasBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        container.querySelector('#raceCar').style.left = '265px';
        setMsg('轟隆隆——極速衝過終點線！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 850))]);
          if (res && (res.ok || res.already)) {
            const flag = container.querySelector('#carFlag');
            flag.textContent = `🏁 衝線獲得 +${res.points} 分！`;
            flag.style.display = 'block';
            setMsg(`極速衝線！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 11. 🎈 充氣爆氣球挑戰
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎈 充氣爆氣球挑戰',
    hint: '連按 4 下「用力打氣」，把氣球吹爆揭曉分數！',
    render(container, claimPointsFn) {
      let pumps = 0, busy = false;
      container.innerHTML = `
        <div class="lp-stage balloon-stage"><div class="big-balloon" id="bigBalloon">0 / 4</div></div>
        <button type="button" class="btn sm" id="pumpBtn">用力打氣！ 💨</button>
      `;
      const balloon = container.querySelector('#bigBalloon');
      const pumpBtn = container.querySelector('#pumpBtn');
      pumpBtn.onclick = async function () {
        if (busy) return;
        pumps++;
        if (pumps < 4) {
          balloon.style.transform = `scale(${1 + pumps * 0.28})`;
          balloon.textContent = `${pumps} / 4`;
          setMsg(pumps === 3 ? '好鼓好鼓！再打最後一下就要爆啦！' : '氣球變大囉，繼續打氣！');
          return;
        }
        busy = true;
        pumpBtn.disabled = true;
        balloon.classList.add('boom');
        balloon.textContent = '💥 砰！';
        setMsg('砰一聲炸開啦，看看裡面藏了幾分…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            balloon.textContent = `+${res.points} 分`;
            setMsg(`氣球炸出大驚喜！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          pumpBtn.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 12. 🧺 幸運籃子接星星
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🧺 幸運籃子接星星',
    hint: '看準搖擺的籃子，按下「接住星星！」把流星接進籃裡！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage catch-stage" id="catchStage">
          <div class="fall-star" id="fallStar">⭐</div>
          <div class="catch-basket" id="catchBasket">接星星</div>
        </div>
        <button type="button" class="btn green sm" id="catchBtn">接住星星！ ⭐</button>
      `;
      container.querySelector('#catchBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const stage = container.querySelector('#catchStage');
        const star = container.querySelector('#fallStar');
        const basket = container.querySelector('#catchBasket');

        const stageRect = stage.getBoundingClientRect();
        const basketRect = basket.getBoundingClientRect();
        const currentLeft = basketRect.left - stageRect.left;
        const basketCenter = currentLeft + basketRect.width / 2;

        basket.classList.add('paused');
        basket.style.left = `${currentLeft}px`;
        setMsg('咻——大星星朝著籃子飛過去啦！');

        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 150))]);
          const pts = (res && res.points) || 1;
          const offset = pts >= 3 ? 0 : (pts === 2 ? 14 : -22);
          star.style.left = `${basketCenter + offset}px`;
          star.style.top = '112px';
          if (pts === 1) star.style.transform = 'translateX(-50%) rotate(-35deg)';

          await new Promise(r => setTimeout(r, 500));
          if (res && (res.ok || res.already)) {
            star.style.display = 'none';
            basket.textContent = `⭐+${res.points}分`;
            setMsg(`成功接住大星星！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 13. 🎂 許願吹蠟燭
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎂 許願吹蠟燭',
    hint: '點擊「用力吹一口氣」，把蛋糕上的蠟燭全部吹熄！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage cake-stage">
          <div class="candles-row">
            <div class="candle-item"><span class="flame">🔥</span><div class="candle-stick"></div></div>
            <div class="candle-item"><span class="flame">🔥</span><div class="candle-stick" style="background:#F6D27A"></div></div>
            <div class="candle-item"><span class="flame">🔥</span><div class="candle-stick" style="background:#B9DAA5"></div></div>
          </div>
          <div class="cake-body" id="cakeBody">🎂 許願蛋糕</div>
        </div>
        <button type="button" class="btn sky sm" id="blowBtn">呼～用力吹熄蠟燭！ 🌬️</button>
      `;
      container.querySelector('#blowBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        container.querySelectorAll('.flame').forEach(f => f.classList.add('out'));
        setMsg('呼——蠟燭全熄啦，願望成真！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 500))]);
          if (res && (res.ok || res.already)) {
            const cake = container.querySelector('#cakeBody');
            cake.style.background = '#F6D27A';
            cake.style.color = '#D9453D';
            cake.textContent = `🎉 獲得 +${res.points} 分`;
            setMsg(`願望實現！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 14. 🌠 夜空流星許願
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🌠 夜空流星許願',
    hint: '點擊「對流星許願」，看看夜空會賜給你幾分祝福！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage wish-sky" id="wishSky">
          <span style="position:absolute;top:24px;left:36px;color:#FFF;opacity:.7">✦</span>
          <span style="position:absolute;bottom:28px;right:48px;color:#FFF;opacity:.7">✦</span>
          <div class="shooting-star" id="meteorEl">🌠</div>
        </div>
        <button type="button" class="btn sm" id="wishBtn">🙏 對流星許願！</button>
      `;
      container.querySelector('#wishBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        container.querySelector('#meteorEl').classList.add('fly');
        setMsg('流星劃過夜空，誠心許願中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 850))]);
          if (res && (res.ok || res.already)) {
            container.querySelector('#wishSky').insertAdjacentHTML('beforeend', `<div class="lp-badge-pts">✨ 願望實現 +${res.points} 分</div>`);
            setMsg(`流星聽見你的願望了！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 15. 🗝️ 神秘海盜開寶箱
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🗝️ 神秘海盜開寶箱',
    hint: '選一個藏寶箱打開，看看裡面裝了幾顆星星分數！',
    render(container, triggerDraw) {
      const names = ['黃金寶箱', '海洋寶箱', '森林寶箱'];
      container.innerHTML = `<div class="lp-chests">${[0, 1, 2].map(i => `<button type="button" class="lp-chest-btn" data-chest="${i}"><span style="font-size:40px">🧰</span><span style="font-size:16px;font-weight:700">${names[i]}</span></button>`).join('')}</div>`;
      let busy = false;
      container.firstElementChild.addEventListener('click', async function (ev) {
        const btn = ev.target.closest('[data-chest]');
        if (!btn || busy) return;
        busy = true;
        const picked = +btn.dataset.chest;
        const allBtns = [...container.querySelectorAll('.lp-chest-btn')];
        allBtns.forEach(b => b.disabled = true);
        btn.classList.add('opened');
        btn.firstElementChild.style.animation = 'lpShake .45s ease-in-out';
        try {
          const [res] = await Promise.all([triggerDraw(), new Promise(r => setTimeout(r, 550))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            allBtns.forEach((b, idx) => {
              if (idx === picked) b.innerHTML = `<span style="font-size:38px">✨</span><span style="font-size:26px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
              else { b.classList.add('dim'); b.innerHTML = `<span style="font-size:34px">📦</span><span style="font-size:16px;font-weight:700">+${others[oi++]} 分</span>`; }
            });
            setMsg(`寶箱開啟！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          allBtns.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 16. 🔨 草原打地鼠
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🔨 草原打地鼠',
    hint: '地鼠探頭出來啦！快點任一隻小地鼠敲出幸運分數！',
    render(container, triggerDraw) {
      const critters = ['🐹', '🐰', '🐻', '🦊'];
      container.innerHTML = `<div class="lp-mole-stage">${[0, 1, 2, 3].map(i => `<button type="button" class="lp-hole-btn" data-hole="${i}"><span class="lp-mole-critter">${critters[i]}</span><span class="lp-hole-pit"></span></button>`).join('')}</div>`;
      const holes = [...container.querySelectorAll('.lp-hole-btn')];
      let activeIdx = 0;
      holes[0].classList.add('up');
      const iv = setInterval(() => {
        if (!holes[0].isConnected) { clearInterval(iv); return; }
        holes.forEach(h => h.classList.remove('up'));
        activeIdx = (activeIdx + 1) % 4;
        holes[activeIdx].classList.add('up');
        holes[(activeIdx + 2) % 4].classList.add('up');
      }, 650);

      let busy = false;
      container.firstElementChild.addEventListener('click', async function (ev) {
        const btn = ev.target.closest('[data-hole]');
        if (!btn || busy) return;
        busy = true;
        clearInterval(iv);
        const picked = +btn.dataset.hole;
        holes.forEach(h => { h.disabled = true; h.classList.add('up'); });
        btn.classList.add('bonked');
        btn.querySelector('.lp-mole-critter').textContent = '💫';
        try {
          const [res] = await Promise.all([triggerDraw(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3, 2].filter(n => n !== res.points);
            let oi = 0;
            holes.forEach((h, idx) => {
              if (idx === picked) h.insertAdjacentHTML('beforeend', `<span class="lp-mole-pts">🔨 +${res.points}分</span>`);
              else { h.classList.add('dim'); h.insertAdjacentHTML('beforeend', `<span class="lp-mole-pts" style="background:#FFF">+${others[oi++]}分</span>`); }
            });
            setMsg(`正中地鼠！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          holes.forEach(h => h.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 17. 🕹️ 歡樂夾娃娃機
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🕹️ 歡樂夾娃娃機',
    hint: '看準移動的爪子，按下「下爪夾取」夾起幸運扭蛋！',
    render(container, triggerDraw) {
      container.innerHTML = `
        <div class="lp-stage lp-claw-box">
          <div class="lp-claw-rail"></div>
          <div class="lp-claw-rig" id="lpClawRig">
            <div class="lp-claw-cable" id="lpClawCable"></div>
            <div style="font-size:30px;line-height:1;margin-top:-4px">🪝</div>
          </div>
          <div style="position:absolute;bottom:46px;left:14px;right:14px;display:flex;justify-content:space-around;font-size:30px;pointer-events:none"><span>🧸</span><span>🥚</span><span>🎁</span><span>🌟</span></div>
        </div>
        <button type="button" class="btn green sm" id="lpGrabBtn">🕹️ 下爪夾取！</button>
      `;
      let busy = false;
      const grabBtn = container.querySelector('#lpGrabBtn');
      const rig = container.querySelector('#lpClawRig');
      const cable = container.querySelector('#lpClawCable');
      grabBtn.addEventListener('click', async function () {
        if (busy) return;
        busy = true;
        grabBtn.disabled = true;
        rig.classList.add('paused');
        cable.style.height = '86px';
        try {
          const [res] = await Promise.all([triggerDraw(), new Promise(r => setTimeout(r, 550))]);
          cable.style.height = '24px';
          await new Promise(r => setTimeout(r, 480));
          if (res && (res.ok || res.already)) {
            rig.insertAdjacentHTML('beforeend', `<div class="lp-claw-prize">+${res.points}</div>`);
            setMsg(`成功夾起幸運扭蛋！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          cable.style.height = '24px';
          rig.classList.remove('paused');
          grabBtn.disabled = false;
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 18. 🎰 幸運拉霸機
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎰 幸運拉霸機',
    hint: '按下拉桿轉動輪盤，看看會轉出幾分好運！',
    render(container, claimPointsFn) {
      let busy = false;
      const icons = ['⭐', '💎', '👑', '🍀', '🚀', '🎁'];
      container.innerHTML = `
        <div style="display:inline-flex;gap:10px;margin:10px auto 14px;padding:14px 18px;border-radius:18px;background:#FFF3C4;border:3px solid #3E3A39;box-shadow:4px 4px 0 #3E3A39;">
          <div class="sm-reel" style="width:66px;height:76px;border-radius:12px;background:#FFFEFA;border:3px solid #3E3A39;display:grid;place-items:center;font-size:36px;font-weight:700;">❓</div>
          <div class="sm-reel" style="width:66px;height:76px;border-radius:12px;background:#FFFEFA;border:3px solid #3E3A39;display:grid;place-items:center;font-size:36px;font-weight:700;">❓</div>
          <div class="sm-reel" style="width:66px;height:76px;border-radius:12px;background:#FFFEFA;border:3px solid #3E3A39;display:grid;place-items:center;font-size:36px;font-weight:700;">❓</div>
        </div>
        <div><button type="button" class="btn green sm" id="smSpinBtn">🕹️ 拉下拉桿！</button></div>
      `;
      const reels = [...container.querySelectorAll('.sm-reel')];
      const btn = container.querySelector('#smSpinBtn');
      btn.onclick = async function () {
        if (busy) return;
        busy = true;
        btn.disabled = true;
        setMsg('轉動中…祝你轉出大獎！');
        const timers = reels.map((el, idx) => { let i = idx; return setInterval(() => { el.textContent = icons[i++ % icons.length]; }, 75); });
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 900))]);
          const targetIcon = res && res.points >= 3 ? '👑' : (res && res.points === 2 ? '💎' : '⭐');
          [0, 350, 700].forEach((delay, idx) => {
            setTimeout(() => {
              clearInterval(timers[idx]);
              reels[idx].textContent = targetIcon;
              if (idx === 2 && res && (res.ok || res.already)) {
                reels[1].textContent = `+${res.points}分`;
                reels[1].style.fontSize = '22px';
                reels[1].style.color = '#D9453D';
                setMsg(`三連線大獎！獲得 +${res.points} 分！`);
                showScoreBanner(container, res.points);
              }
            }, delay);
          });
        } catch (e) {
          timers.forEach(t => clearInterval(t));
          setMsg(e.message || '發生錯誤');
          btn.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 19. 🔨 敲敲幸運金蛋
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🔨 敲敲幸運金蛋',
    hint: '點擊一顆閃亮金蛋把它敲破，看看裡面藏了幾分！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div style="display:flex;justify-content:center;gap:12px;margin:12px auto 14px;">
          ${[1, 2, 3, 4].map(n => `<button type="button" class="ge-egg" style="width:72px;height:88px;border-radius:50% 50% 45% 45%;border:3px solid #3E3A39;background:#F6D27A;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;"><span style="font-size:30px;pointer-events:none">🥚</span><span style="font-size:13px;font-weight:700;margin-top:2px;pointer-events:none">#${n}</span></button>`).join('')}
        </div>
      `;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('.ge-egg');
        if (!btn || busy) return;
        busy = true;
        const all = [...container.querySelectorAll('.ge-egg')];
        all.forEach(b => b.disabled = true);
        setMsg('叩！敲破金蛋中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3, 2].filter(n => n !== res.points);
            let oi = 0;
            all.forEach(el => {
              const isMe = el === btn;
              el.style.borderRadius = '16px';
              el.style.background = isMe ? '#FFF3C4' : '#EFECE6';
              el.style.opacity = isMe ? '1' : '0.55';
              if (isMe) el.style.transform = 'scale(1.1)';
              el.innerHTML = `<span style="font-size:24px">${isMe ? '🐣' : '💥'}</span><span style="font-size:15px;font-weight:700;color:${isMe ? '#D9453D' : '#3E3A39'};margin-top:2px">+${isMe ? res.points : others[oi++]}分</span>`;
            });
            setMsg(`敲開金蛋！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 20. ⚡ 反應力抓流星
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '⚡ 反應力抓流星',
    hint: '瞄準中間金色區域，按下按鈕抓住超級流星！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div style="width:100%;max-width:340px;height:44px;margin:14px auto;border-radius:999px;background:#14456A;border:3px solid #3E3A39;box-shadow:3px 3px 0 #3E3A39;position:relative;overflow:hidden;">
          <div style="position:absolute;left:36%;width:28%;top:0;bottom:0;background:rgba(246,210,122,.45);border-left:2.5px dashed #F6D27A;border-right:2.5px dashed #F6D27A;"></div>
          <div id="scStar" style="position:absolute;top:50%;left:8%;transform:translate(-50%,-50%);font-size:24px;transition:left .25s ease-out;user-select:none;">🌠</div>
        </div>
        <button type="button" class="btn green sm" id="scStopBtn">✋ 抓流星！</button>
      `;
      const star = container.querySelector('#scStar');
      const btn = container.querySelector('#scStopBtn');
      let pos = 8, dir = 1, stopped = false;
      const timer = setInterval(() => {
        if (stopped || !star.isConnected) { if (!star.isConnected) clearInterval(timer); return; }
        pos += dir * 3.1;
        if (pos >= 92) { pos = 92; dir = -1; }
        if (pos <= 8) { pos = 8; dir = 1; }
        star.style.left = `${pos}%`;
      }, 20);

      btn.onclick = async function () {
        if (busy) return;
        busy = true;
        stopped = true;
        clearInterval(timer);
        btn.disabled = true;
        const dist = Math.abs(pos - 50);
        const inZone = dist <= 14;
        try {
          const res = await claimPointsFn();
          const pts = (res && res.points) || 1;
          if (pts >= 3 && !inZone) {
            star.style.left = '50%';
            star.textContent = '🌟';
            setMsg(`差一點點，但幸運磁力吸進金區啦！獲得 +${pts} 分！`);
          } else if (inZone) {
            star.textContent = '🌟';
            setMsg(`太神啦！正中紅心抓住流星，獲得 +${pts} 分！`);
          } else if (dist <= 26) {
            star.textContent = '⭐';
            setMsg(`稍微偏了一點，還是順利抓到 +${pts} 分！`);
          } else {
            star.textContent = '⭐';
            setMsg(`在最邊緣驚險撈到流星！獲得 +${pts} 分！`);
          }
          star.style.transform = 'translate(-50%,-50%) scale(1.3)';
          showScoreBanner(container, pts);
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          btn.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 21. 🧧 幸運紅包牆
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🧧 幸運紅包牆',
    hint: '選一個最有緣分的喜氣紅包打開吧！',
    render(container, claimPointsFn) {
      let busy = false;
      const words = ['福', '吉', '星', '旺', '樂', '讚'];
      container.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(3,86px);gap:10px;justify-content:center;margin:10px auto 14px;">
          ${words.map(w => `<button type="button" class="re-card" style="height:92px;border-radius:14px;border:3px solid #3E3A39;background:#D9453D;color:#F6D27A;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;"><div style="width:36px;height:36px;border-radius:50%;background:#F6D27A;border:2px solid #3E3A39;color:#D9453D;display:grid;place-items:center;font-size:18px;font-weight:700;pointer-events:none">${w}</div><span style="font-size:12px;margin-top:5px;color:#FFFDF5;pointer-events:none">點擊開啟</span></button>`).join('')}
        </div>
      `;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('.re-card');
        if (!btn || busy) return;
        busy = true;
        const all = [...container.querySelectorAll('.re-card')];
        all.forEach(b => b.disabled = true);
        setMsg('拆開紅包中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3, 1, 2].filter(n => n !== res.points);
            let oi = 0;
            all.forEach(el => {
              const isMe = el === btn;
              el.style.background = isMe ? '#FFF3C4' : '#FDEBE6';
              el.style.color = isMe ? '#D9453D' : '#3E3A39';
              el.style.opacity = isMe ? '1' : '0.55';
              if (isMe) el.style.transform = 'scale(1.08)';
              el.innerHTML = `<span style="font-size:20px;font-weight:700">+${isMe ? res.points : (others[oi++] || 1)}分</span>`;
            });
            setMsg(`喜氣紅包打開啦！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 22. 🎯 射飛鏢氣球
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎯 射飛鏢氣球',
    hint: '點擊任一顆彩色氣球射出飛鏢！',
    render(container, claimPointsFn) {
      let busy = false;
      const colors = ['#F2A497', '#A8D3E6', '#B9DAA5', '#F6D27A', '#D7C4F2', '#F7B7D2'];
      container.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(3,86px);gap:10px;justify-content:center;margin:10px auto 14px;">
          ${colors.map((c, i) => `<button type="button" class="db-ball" style="height:86px;border-radius:16px;border:3px solid #3E3A39;background:#FFFEFA;box-shadow:3px 3px 0 #3E3A39;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .15s;"><div style="width:42px;height:48px;border-radius:50% 50% 48% 48%;background:${c};border:2.5px solid #3E3A39;display:grid;place-items:center;font-weight:700;font-size:15px;pointer-events:none">${i + 1}</div><div style="width:2.5px;height:10px;background:#3E3A39;pointer-events:none"></div></button>`).join('')}
        </div>
      `;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('.db-ball');
        if (!btn || busy) return;
        busy = true;
        const all = [...container.querySelectorAll('.db-ball')];
        all.forEach(b => b.disabled = true);
        setMsg('咻——飛鏢射中氣球！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 400))]);
          if (res && (res.ok || res.already)) {
            btn.style.transform = 'scale(1.12)';
            btn.style.background = '#FFF3C4';
            btn.style.borderColor = '#D9453D';
            btn.innerHTML = `<span style="font-size:26px">💥</span><span style="font-size:16px;font-weight:700;color:#D9453D">+${res.points}分</span>`;
            all.forEach(el => { if (el !== btn) el.style.opacity = '0.5'; });
            setMsg(`正中氣球！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 23. 🏀 街頭投籃機
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🏀 街頭投籃機',
    hint: '看準移動的籃框投出籃球，空心入網最高 +3 分！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage hoop-stage" id="hoopStage">
          <div class="hoop-rig" id="hoopRig">
            <div class="hoop-board"><div class="hoop-sq"></div></div>
            <div class="hoop-rim"></div>
            <div class="hoop-net"></div>
          </div>
          <div class="bball" id="bBall">🏀</div>
        </div>
        <button type="button" class="btn green sm" id="shootBtn">🏀 投籃出手！</button>
      `;
      container.querySelector('#shootBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const stage = container.querySelector('#hoopStage');
        const rig = container.querySelector('#hoopRig');
        const ball = container.querySelector('#bBall');

        const sRect = stage.getBoundingClientRect();
        const rRect = rig.getBoundingClientRect();
        const rigLeft = rRect.left - sRect.left;
        const hoopCenterX = rigLeft + rRect.width / 2;

        rig.classList.add('paused');
        rig.style.left = `${rigLeft}px`;
        setMsg('咻——籃球劃出漂亮拋物線！');

        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 150))]);
          const pts = (res && res.points) || 1;

          ball.style.left = `${hoopCenterX}px`;
          ball.style.bottom = '136px';
          ball.style.transform = 'translateX(-50%) scale(.72)';
          await new Promise(r => setTimeout(r, 420));

          if (pts >= 3) setMsg(`唰！完美空心刷網入袋，獲得 +${pts} 分！`);
          else if (pts === 2) { ball.style.left = `${hoopCenterX + 12}px`; setMsg(`咚！擦板反彈進球，獲得 +${pts} 分！`); }
          else { ball.style.left = `${hoopCenterX - 14}px`; setMsg(`框框轉了一圈幸運掉進籃網，獲得 +${pts} 分！`); }

          ball.style.bottom = '72px';
          await new Promise(r => setTimeout(r, 320));
          if (res && (res.ok || res.already)) showScoreBanner(container, pts);
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 24. 🎣 池塘釣大魚
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎣 池塘釣大魚',
    hint: '水波晃動啦！點擊「用力拉竿！」看看釣起什麼寶物！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage fish-pond" id="fishPond">
          <div style="position:absolute;top:12px;right:18px;font-size:36px">🎣</div>
          <div class="fish-bobber bite" id="fishBob">🔴</div>
          <div style="position:absolute;bottom:14px;left:24px;font-size:24px;opacity:.6">🐟</div>
          <div style="position:absolute;bottom:22px;right:34px;font-size:24px;opacity:.6">🐠</div>
        </div>
        <button type="button" class="btn green sm" id="pullRodBtn">🎣 用力拉竿！</button>
      `;
      container.querySelector('#pullRodBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const bob = container.querySelector('#fishBob');
        bob.classList.remove('bite');
        bob.style.top = '20px';
        setMsg('嘿咻——有大傢伙上鉤了，用力拉起來！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 500))]);
          if (res && (res.ok || res.already)) {
            bob.style.display = 'none';
            const icon = res.points >= 3 ? '🐋' : (res.points === 2 ? '🐟' : '🦐');
            container.querySelector('#fishPond').insertAdjacentHTML('beforeend', `<div class="fish-catch">${icon}</div>`);
            setMsg(`釣到大寶物啦！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 25. 🎯 旋轉射箭靶
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎯 旋轉射箭靶',
    hint: '瞄準上下晃動的箭靶，按下「放箭射擊！」！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage arch-stage" id="archStage">
          <div class="arch-target" id="archTarget"></div>
        </div>
        <button type="button" class="btn green sm" id="shootArrowBtn">🏹 放箭射擊！</button>
      `;
      container.querySelector('#shootArrowBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const target = container.querySelector('#archTarget');
        target.classList.add('paused');
        setMsg('嗖——箭矢破空飛向標靶！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const offset = res.points >= 3 ? 0 : (res.points === 2 ? 22 : 40);
            target.insertAdjacentHTML('beforeend', `<div class="arch-arrow" style="top:${42 - offset}px;left:${48 + offset}px">🎯</div>`);
            setMsg(`箭矢命中標靶！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 26. 🔨 遊樂園大力士槌
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🔨 遊樂園大力士槌',
    hint: '點擊「全力敲擊！」，把能量柱敲上頂端敲響大鐘！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage hammer-stage" id="hamStage">
          <div style="font-size:46px;transition:transform .25s" id="bigHammer">🔨</div>
          <div class="tower-bar">
            <div class="tower-bell" id="towerBell">🔔</div>
            <div class="tower-fill" id="towerFill"></div>
          </div>
        </div>
        <button type="button" class="btn green sm" id="smashBtn">💥 全力敲擊！</button>
      `;
      container.querySelector('#smashBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const ham = container.querySelector('#bigHammer');
        ham.style.transform = 'rotate(55deg) translateY(14px)';
        setMsg('咚——！能量柱正在往上衝！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 200))]);
          const pts = (res && res.points) || 1;
          container.querySelector('#towerFill').style.height = pts >= 3 ? '100%' : (pts === 2 ? '68%' : '42%');
          await new Promise(r => setTimeout(r, 550));
          if (pts >= 3) container.querySelector('#towerBell').style.animation = 'lpShake .4s infinite';
          if (res && (res.ok || res.already)) {
            setMsg(`敲出驚人力量！獲得 +${pts} 分！`);
            showScoreBanner(container, pts);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 27. 🐸 荷葉青蛙跳跳樂
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🐸 荷葉青蛙跳跳樂',
    hint: '點擊「青蛙出發！」，跳過三片荷葉抵達寶藏！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage frog-pond">
          <div class="lily-pad" style="top:120px;left:24px"></div>
          <div class="lily-pad" style="top:72px;left:112px"></div>
          <div class="lily-pad" style="top:116px;left:198px"></div>
          <div class="lily-pad" style="top:58px;left:265px;background:#F6D27A"></div>
          <div class="frog-char" id="frogEl" style="top:96px;left:40px">🐸</div>
          <div style="position:absolute;top:32px;left:282px;font-size:28px" id="frogGoal">🎁</div>
        </div>
        <button type="button" class="btn green sm" id="frogJumpBtn">🐸 青蛙出發！</button>
      `;
      container.querySelector('#frogJumpBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const frog = container.querySelector('#frogEl');
        setMsg('呱呱！小青蛙正在荷葉上跳躍…');
        const apiPromise = claimPointsFn();
        const hops = [{ top: '48px', left: '128px' }, { top: '92px', left: '214px' }, { top: '34px', left: '278px' }];
        for (const h of hops) {
          await new Promise(r => setTimeout(r, 260));
          frog.style.top = h.top;
          frog.style.left = h.left;
        }
        try {
          const res = await apiPromise;
          if (res && (res.ok || res.already)) {
            container.querySelector('#frogGoal').textContent = '✨';
            setMsg(`小青蛙順利抵達寶藏！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 28. 🃏 幸運塔羅翻翻牌
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🃏 幸運塔羅翻翻牌',
    hint: '憑直覺選一張神秘塔羅牌翻開吧！',
    render(container, claimPointsFn) {
      let busy = false;
      const names = ['太陽牌', '星星牌', '月亮牌'];
      container.innerHTML = `<div class="tarot-grid">${names.map((n, i) => `<button type="button" class="tarot-card" data-tc="${i}"><span style="font-size:32px">🔮</span><span style="font-size:15px;font-weight:700">${n}</span></button>`).join('')}</div>`;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-tc]');
        if (!btn || busy) return;
        busy = true;
        const picked = +btn.dataset.tc;
        const all = [...container.querySelectorAll('.tarot-card')];
        all.forEach(b => b.disabled = true);
        setMsg('神秘牌面揭曉中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            all.forEach((c, idx) => {
              if (idx === picked) {
                c.classList.add('flipped');
                c.innerHTML = `<span style="font-size:30px">🌟</span><span style="font-size:24px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
              } else {
                c.classList.add('dim');
                c.innerHTML = `<span style="font-size:24px">✨</span><span style="font-size:16px;font-weight:700">+${others[oi++]} 分</span>`;
              }
            });
            setMsg(`翻出幸運牌面！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 29. 🛸 外星飛碟抓牛牧場
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🛸 外星飛碟抓牛牧場',
    hint: '控制盤旋的飛碟發射牽引光束，吸走幸運乳牛！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage ufo-stage" id="ufoStage">
          <div class="ufo-ship" id="ufoShip">🛸</div>
          <div class="ufo-beam" id="ufoBeam"></div>
          <div class="ufo-cow" id="ufoCow" style="left:45%">🐄</div>
        </div>
        <button type="button" class="btn green sm" id="beamBtn">⚡ 發射牽引光束！</button>
      `;
      container.querySelector('#beamBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const stage = container.querySelector('#ufoStage');
        const ship = container.querySelector('#ufoShip');
        const beam = container.querySelector('#ufoBeam');
        const cow = container.querySelector('#ufoCow');

        const sRect = stage.getBoundingClientRect();
        const uRect = ship.getBoundingClientRect();
        const uLeft = uRect.left - sRect.left;

        ship.classList.add('paused');
        ship.style.left = `${uLeft}px`;
        beam.style.left = `${uLeft - 4}px`;
        beam.style.height = '106px';
        cow.style.left = `${uLeft + 4}px`;
        setMsg('嗶嗶嗶——外星光束正在吸起幸運乳牛！');

        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 200))]);
          cow.style.bottom = '96px';
          cow.style.transform = 'scale(.5) rotate(25deg)';
          await new Promise(r => setTimeout(r, 500));
          beam.style.height = '0';
          cow.style.display = 'none';
          if (res && (res.ok || res.already)) {
            setMsg(`外星捕獲成功！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 30. ⚗️ 魔法藥水調配師
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '⚗️ 魔法藥水調配師',
    hint: '把 3 種魔法材料丟進大鍋爐，煉製幸運分數藥水！',
    render(container, claimPointsFn) {
      let added = 0, busy = false;
      container.innerHTML = `
        <div class="lp-stage potion-stage">
          <div class="potion-ing">
            <button type="button" class="ing-btn" data-ing="0">🍄 蘑菇</button>
            <button type="button" class="ing-btn" data-ing="1">🌿 幸運草</button>
            <button type="button" class="ing-btn" data-ing="2">✨ 星塵</button>
          </div>
          <div class="cauldron" id="cauldronEl">0 / 3</div>
        </div>
      `;
      const caul = container.querySelector('#cauldronEl');
      container.querySelector('.potion-ing').addEventListener('click', async (ev) => {
        const btn = ev.target.closest('.ing-btn');
        if (!btn || busy) return;
        btn.disabled = true;
        added++;
        caul.textContent = `${added} / 3`;
        caul.style.transform = 'scale(1.08)';
        setTimeout(() => caul.style.transform = 'scale(1)', 150);

        if (added < 3) {
          setMsg(`已加入 ${added} 種材料，繼續放入魔法素材！`);
          return;
        }
        busy = true;
        caul.textContent = '💨 冒煙中…';
        setMsg('咕嘟咕嘟…魔法大鍋爐正在煉製獎勵！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 550))]);
          if (res && (res.ok || res.already)) {
            caul.style.background = '#D9453D';
            caul.style.color = '#FFF3C4';
            caul.textContent = `🧪 +${res.points}分`;
            setMsg(`魔法藥水煉製成功！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 31. 🧊 冰山敲冰尋寶
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🧊 冰山敲冰尋寶',
    hint: '選一塊晶瑩剔透的冰塊敲碎，把裡面的寶石救出來！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `<div class="ice-grid">${[0, 1, 2, 3, 4, 5].map(i => `<button type="button" class="ice-block" data-ice="${i}">🧊</button>`).join('')}</div>`;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-ice]');
        if (!btn || busy) return;
        busy = true;
        const all = [...container.querySelectorAll('.ice-block')];
        all.forEach(b => b.disabled = true);
        btn.textContent = '⛏️';
        setMsg('喀啦！用力敲開厚厚的冰層…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            btn.classList.add('cracked');
            btn.textContent = `💎 +${res.points}分`;
            all.forEach(b => { if (b !== btn) b.classList.add('dim'); });
            setMsg(`敲出閃亮寶石！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 32. 🍩 甜蜜甜甜圈轉轉樂
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🍩 甜蜜甜甜圈轉轉樂',
    hint: '點擊「轉動甜甜圈！」，看看轉出哪種幸運口味！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage donut-stage">
          <div class="donut-ring" id="donutRing">
            <div class="donut-hole" id="donutHole">🍩</div>
          </div>
        </div>
        <button type="button" class="btn coral sm" id="donutBtn">🍩 轉動甜甜圈！</button>
      `;
      container.querySelector('#donutBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const ring = container.querySelector('#donutRing');
        const hole = container.querySelector('#donutHole');
        const deg = 1080 + Math.floor(Math.random() * 360);
        ring.style.transform = `rotate(${deg}deg)`;
        setMsg('甜甜圈香噴噴旋轉中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 1300))]);
          if (res && (res.ok || res.already)) {
            hole.style.transform = `rotate(-${deg}deg)`;
            hole.textContent = `+${res.points}分`;
            setMsg(`美味大獎出爐！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 33. 🤿 深海潛水尋珍珠
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🤿 深海潛水尋珍珠',
    hint: '點擊「下潛尋寶！」，潛入海底打開巨型珍珠貝！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage diver-sea">
          <div class="diver-char" id="diverEl">🤿</div>
          <div style="position:absolute;top:52px;right:56px;font-size:24px;opacity:.7">🐠</div>
          <div style="position:absolute;bottom:68px;left:42px;font-size:24px;opacity:.7">🐙</div>
          <div class="diver-pearl" id="pearlEl">🦪 珍珠貝</div>
        </div>
        <button type="button" class="btn sky sm" id="diveBtn">🫧 下潛尋寶！</button>
      `;
      container.querySelector('#diveBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const diver = container.querySelector('#diverEl');
        diver.style.top = '112px';
        diver.style.left = '155px';
        setMsg('咕嚕嚕…潛水員游向海底巨型珍珠貝！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 750))]);
          if (res && (res.ok || res.already)) {
            const pearl = container.querySelector('#pearlEl');
            pearl.style.background = '#FFF3C4';
            pearl.style.borderColor = '#D9453D';
            pearl.style.color = '#D9453D';
            pearl.textContent = `✨ +${res.points} 分`;
            setMsg(`找到閃亮大珍珠！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 34. 🥠 幸運籤餅敲開樂
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🥠 幸運籤餅敲開樂',
    hint: '選一塊酥脆的幸運餅乾剝開，看看裡面的幸運紙條！',
    render(container, claimPointsFn) {
      let busy = false;
      const tags = ['開心餅', '智慧餅', '勇氣餅'];
      container.innerHTML = `<div class="cookie-row">${tags.map((t, i) => `<button type="button" class="cookie-btn" data-ck="${i}"><span style="font-size:40px">🥠</span><span style="font-size:16px;font-weight:700">${t}</span></button>`).join('')}</div>`;
      container.firstElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-ck]');
        if (!btn || busy) return;
        busy = true;
        const picked = +btn.dataset.ck;
        const all = [...container.querySelectorAll('.cookie-btn')];
        all.forEach(b => b.disabled = true);
        setMsg('喀滋！剝開幸運籤餅中…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            all.forEach((b, idx) => {
              if (idx === picked) {
                b.classList.add('open');
                b.innerHTML = `<span style="font-size:34px">📜</span><span style="font-size:22px;font-weight:700;color:#D9453D">+${res.points} 分</span>`;
              } else {
                b.classList.add('dim');
                b.innerHTML = `<span style="font-size:30px">🍪</span><span style="font-size:16px;font-weight:700">+${others[oi++]} 分</span>`;
              }
            });
            setMsg(`紙條寫著好運降臨！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          all.forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 35. 🔮 夜市彈珠台大冒險
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🔮 夜市彈珠台大冒險',
    hint: '拉動彈簧發射彈珠，看看彈珠最後掉進哪一格！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage pinball-box">
          <div class="pb-ball" id="pbBall"></div>
          <div style="position:absolute;top:56px;left:28%;font-size:16px">🔸</div>
          <div style="position:absolute;top:56px;right:28%;font-size:16px">🔸</div>
          <div style="position:absolute;top:96px;left:20%;font-size:16px">🔸</div>
          <div style="position:absolute;top:96px;left:50%;transform:translateX(-50%);font-size:16px">🔸</div>
          <div style="position:absolute;top:96px;right:20%;font-size:16px">🔸</div>
          <div class="pb-slots">
            <div class="pb-slot" id="pbs0">？</div>
            <div class="pb-slot" id="pbs1">？</div>
            <div class="pb-slot" id="pbs2">？</div>
          </div>
        </div>
        <button type="button" class="btn green sm" id="pbLaunchBtn">🕹️ 發射彈珠！</button>
      `;
      container.querySelector('#pbLaunchBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const ball = container.querySelector('#pbBall');
        setMsg('叮叮噹噹！彈珠正在彈跳中…');
        const apiPromise = claimPointsFn();
        const bounces = [{ top: '54px', left: '36%' }, { top: '94px', left: '64%' }];
        for (const b of bounces) {
          await new Promise(r => setTimeout(r, 260));
          ball.style.top = b.top;
          ball.style.left = b.left;
        }
        try {
          const res = await apiPromise;
          const targetSlot = Math.floor(Math.random() * 3);
          const slotLefts = ['18%', '50%', '82%'];
          await new Promise(r => setTimeout(r, 240));
          ball.style.top = '144px';
          ball.style.left = slotLefts[targetSlot];
          await new Promise(r => setTimeout(r, 260));
          if (res && (res.ok || res.already)) {
            const others = [1, 2, 3].filter(n => n !== res.points);
            let oi = 0;
            [0, 1, 2].forEach(i => {
              const el = container.querySelector('#pbs' + i);
              if (i === targetSlot) { el.classList.add('win'); el.textContent = `+${res.points} 分`; }
              else { el.textContent = `+${others[oi++]} 分`; }
            });
            setMsg(`彈珠進洞啦！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 36. 🌱 快樂小農夫澆水
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🌱 快樂小農夫澆水',
    hint: '連按 3 下「澆水施肥」，讓小樹苗開花結果！',
    render(container, claimPointsFn) {
      let waters = 0, busy = false;
      const stages = ['🌱', '🌿', '🌳'];
      container.innerHTML = `
        <div class="lp-stage plant-stage">
          <div class="plant-bud" id="plantBud">🌱</div>
          <div class="plant-pot" id="plantPot">小花盆</div>
        </div>
        <button type="button" class="btn green sm" id="waterBtn">🚿 澆水施肥！(0/3)</button>
      `;
      const bud = container.querySelector('#plantBud');
      const btn = container.querySelector('#waterBtn');
      btn.onclick = async function () {
        if (busy) return;
        waters++;
        if (waters < 3) {
          bud.textContent = stages[waters];
          bud.style.transform = `scale(${1 + waters * 0.25})`;
          btn.textContent = `🚿 澆水施肥！(${waters}/3)`;
          setMsg('小植物喝飽水長高囉，繼續澆水！');
          return;
        }
        busy = true;
        btn.disabled = true;
        btn.textContent = '🌸 開花結果啦！';
        bud.style.transform = 'scale(1.65)';
        setMsg('哇！大樹結出閃亮亮的金蘋果啦…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            bud.textContent = res.points >= 3 ? '🍎👑🍎' : (res.points === 2 ? '🍎🍎' : '🍎');
            const pot = container.querySelector('#plantPot');
            pot.style.background = '#F6D27A';
            pot.style.color = '#D9453D';
            pot.textContent = `+${res.points} 分`;
            setMsg(`大豐收！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          btn.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 37. 🥷 忍者飛鏢切卷軸
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🥷 忍者飛鏢切卷軸',
    hint: '點擊「發射手裏劍！」，切開神秘忍術卷軸！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage ninja-stage">
          <div style="font-size:42px">🥷</div>
          <div class="ninja-star" id="ninjaStar">💠</div>
          <div class="ninja-scroll" id="ninjaScroll">📜</div>
        </div>
        <button type="button" class="btn sm" id="ninjaBtn">⚡ 發射手裏劍！</button>
      `;
      container.querySelector('#ninjaBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const star = container.querySelector('#ninjaStar');
        star.style.transform = 'translateX(92px) rotate(720deg)';
        setMsg('咻——手裏劍高速旋轉飛出！');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 500))]);
          if (res && (res.ok || res.already)) {
            star.style.display = 'none';
            const scroll = container.querySelector('#ninjaScroll');
            scroll.style.background = '#FFF3C4';
            scroll.style.borderColor = '#D9453D';
            scroll.textContent = `+${res.points}分`;
            setMsg(`完美命中忍術卷軸！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 38. 🧁 夢幻杯子蛋糕裝飾
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🧁 夢幻杯子蛋糕裝飾',
    hint: '挑一款你最喜歡的甜點配料放上杯子蛋糕吧！',
    render(container, claimPointsFn) {
      let busy = false;
      const toppings = [
        { ic: '🍓', name: '大草莓' },
        { ic: '🍒', name: '紅櫻桃' },
        { ic: '🍫', name: '巧克力' }
      ];
      container.innerHTML = `
        <div class="lp-stage cupcake-stage">
          <div class="cupcake-top" id="cupTop">✨</div>
          <div class="cupcake-base" id="cupBase">杯子蛋糕</div>
        </div>
        <div style="display:flex;justify-content:center;gap:10px;">
          ${toppings.map((t, i) => `<button type="button" class="btn sm coral" data-top="${i}">${t.ic} ${t.name}</button>`).join('')}
        </div>
      `;
      container.lastElementChild.addEventListener('click', async (ev) => {
        const btn = ev.target.closest('[data-top]');
        if (!btn || busy) return;
        busy = true;
        const pick = toppings[+btn.dataset.top];
        container.querySelectorAll('[data-top]').forEach(b => b.disabled = true);
        container.querySelector('#cupTop').textContent = pick.ic;
        setMsg(`放上美味的${pick.name}，正在計算美味分數…`);
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 450))]);
          if (res && (res.ok || res.already)) {
            const base = container.querySelector('#cupBase');
            base.style.background = '#F6D27A';
            base.style.color = '#D9453D';
            base.textContent = `+${res.points} 分`;
            setMsg(`超完美甜點完成！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          container.querySelectorAll('[data-top]').forEach(b => b.disabled = false);
          busy = false;
        }
      });
    }
  });

  /* ===================================================================
   * 39. 🦕 恐龍腳印大追蹤
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🦕 恐龍腳印大追蹤',
    hint: '點擊「追蹤腳印！」，沿著神秘腳印找到恐龍寶藏窩！',
    render(container, claimPointsFn) {
      let busy = false;
      container.innerHTML = `
        <div class="lp-stage dino-map">
          <div class="dino-step" id="ds0" style="bottom:20px;left:28px">🐾</div>
          <div class="dino-step" id="ds1" style="bottom:56px;left:96px">🐾</div>
          <div class="dino-step" id="ds2" style="bottom:92px;left:168px">🐾</div>
          <div class="dino-nest" id="dinoNest">🥚 恐龍窩</div>
        </div>
        <button type="button" class="btn green sm" id="trackBtn">🔍 追蹤腳印！</button>
      `;
      container.querySelector('#trackBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        setMsg('順著大腳印一步一步往前追蹤…');
        const apiPromise = claimPointsFn();
        for (let i = 0; i < 3; i++) {
          await new Promise(r => setTimeout(r, 250));
          container.querySelector('#ds' + i).classList.add('lit');
        }
        try {
          const res = await apiPromise;
          if (res && (res.ok || res.already)) {
            const nest = container.querySelector('#dinoNest');
            nest.style.background = '#FFF3C4';
            nest.style.borderColor = '#D9453D';
            nest.style.color = '#D9453D';
            nest.textContent = `🦖 +${res.points} 分`;
            setMsg(`找到恐龍寶藏窩了！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });

  /* ===================================================================
   * 40. 🎡 遊樂園幸運摩天輪
   * =================================================================== */
  window.LOTTO_PLUGINS.push({
    title: '🎡 遊樂園幸運摩天輪',
    hint: '點擊「啟動摩天輪！」，看看最高點停在哪個車廂！',
    render(container, claimPointsFn) {
      let busy = false;
      const cars = [
        { bg: '#F6D27A', style: 'top:-16px;left:51px' },
        { bg: '#F2A497', style: 'top:51px;right:-16px' },
        { bg: '#A8D3E6', style: 'bottom:-16px;left:51px' },
        { bg: '#B9DAA5', style: 'top:51px;left:-16px' }
      ];
      container.innerHTML = `
        <div class="lp-stage ferris-stage">
          <div class="ferris-wheel" id="ferrisWheel">
            ${cars.map(c => `<div class="ferris-car" style="background:${c.bg};${c.style}">⭐</div>`).join('')}
          </div>
          <div class="ferris-center" id="ferrisCenter">🎡</div>
        </div>
        <button type="button" class="btn sky sm" id="ferrisBtn">🎡 啟動摩天輪！</button>
      `;
      container.querySelector('#ferrisBtn').onclick = async function () {
        if (busy) return;
        busy = true;
        this.disabled = true;
        const wheel = container.querySelector('#ferrisWheel');
        const center = container.querySelector('#ferrisCenter');
        const deg = 720 + Math.floor(Math.random() * 360);
        wheel.style.transform = `rotate(${deg}deg)`;
        setMsg('摩天輪緩緩升上高空，風景真美…');
        try {
          const [res] = await Promise.all([claimPointsFn(), new Promise(r => setTimeout(r, 1400))]);
          if (res && (res.ok || res.already)) {
            center.textContent = `+${res.points} 分`;
            setMsg(`摩天輪抵達最高點！獲得 +${res.points} 分！`);
            showScoreBanner(container, res.points);
          }
        } catch (e) {
          setMsg(e.message || '發生錯誤');
          this.disabled = false;
          busy = false;
        }
      };
    }
  });
})();
