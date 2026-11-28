(() => {
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay'), status = document.getElementById('status');
  const pause = document.getElementById('pause'), distance = document.getElementById('distance');
  const gapFill = document.getElementById('gap-fill'), gapLabel = document.getElementById('gap-label');
  const keys = new Set();
  let mode = 'title', state, last = 0, spawn = 0, spawnCount = 0, hazards = [], pointer = false, invincible = 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function reset() { state = { distance: 0, gap: 100, x: 520, y: 420 }; hazards = []; spawn = 0.8; spawnCount = 0; invincible = 0; keys.clear(); }
  reset();
  function start() {
    reset(); mode = 'running'; overlay.hidden = true; overlay.style.display = 'none'; status.textContent = 'Escape to the woods!';
    pause.hidden = false; pause.textContent = 'Pause'; last = 0; canvas.focus();
    setTimeout(() => { if (mode === 'running') status.textContent = ''; }, 2200);
  }
  document.getElementById('start').addEventListener('click', start);
  pause.addEventListener('click', () => {
    if (mode === 'running') { mode = 'paused'; pause.textContent = 'Resume'; status.textContent = 'Paused — take a breather.'; keys.clear(); }
    else if (mode === 'paused') { mode = 'running'; pause.textContent = 'Pause'; status.textContent = ''; last = 0; }
  });
  window.addEventListener('keydown', e => {
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key) && mode === 'running') { e.preventDefault(); keys.add(e.key); }
  });
  window.addEventListener('keyup', e => keys.delete(e.key));
  window.addEventListener('blur', () => keys.clear());
  function point(e) { const r = canvas.getBoundingClientRect(); state.x = clamp((e.clientX-r.left)/r.width*1100, 290, 850); state.y = clamp((e.clientY-r.top)/r.height*570, 260, 490); }
  canvas.addEventListener('pointerdown', e => { if (mode !== 'running') return; pointer = true; canvas.setPointerCapture(e.pointerId); point(e); });
  canvas.addEventListener('pointermove', e => { if (pointer && mode === 'running') point(e); });
  canvas.addEventListener('pointerup', () => pointer = false);
  canvas.addEventListener('pointercancel', () => pointer = false);
  function end(result) {
    mode = result; pause.hidden = true; pointer = false;
    const won = result === 'escaped';
    overlay.innerHTML = `<div class="intro-card"><div class="card-kicker">✦ &nbsp; ${won ? 'FREEDOM AT LAST' : 'THE CHASE IS OVER'} &nbsp; ✦</div><h1>${won ? 'Made it to<br><em>the woods!</em>' : 'Oh, <em>crumbs!</em>'}</h1><p>${won ? 'Cranberry made it home free. That farmer will have to find another dinner!' : 'The farmer caught up! Dodge the kitchen hazards and keep moving to stay ahead.'}</p><button class="primary" id="again" type="button">Play again <span aria-hidden="true">↗</span></button><div class="objective"><b>YOUR RUN</b><span>${Math.floor(state.distance)} metres travelled<br>${won ? 'A legendary escape.' : 'The woods are still waiting.'}</span></div></div>`;
    overlay.style.display = 'flex'; overlay.hidden = false; status.textContent = won ? 'Escaped!' : 'Caught!';
    document.getElementById('again').addEventListener('click', start); document.getElementById('again').focus();
  }
  function update(dt) {
    const dx = (keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0), dy = (keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);
    state.x = clamp(state.x + dx*250*dt, 290, 850); state.y = clamp(state.y + dy*200*dt, 260, 490);
    Object.assign(state, GameRules.advance(state, dt, !!(dx || dy || pointer)));
    invincible = Math.max(0, invincible-dt); spawn -= dt;
    if (spawn <= 0) {
      const x = spawnCount === 0 ? 330 + Math.random() * 130 : spawnCount === 1 ? 650 + Math.random() * 130 : 310 + Math.random() * 510;
      hazards.push({ x, y: 215, kind: GameRules.hazardKind(spawnCount++, Math.random()) });
      spawn = 1.25 + Math.random() * .7;
    }
    for (const h of hazards) { h.y += 170*dt; if (!invincible && Math.abs(h.x-state.x)<42 && Math.abs(h.y-state.y)<38) { state.gap = Math.max(0,state.gap-19); invincible=1; status.textContent='Ouch! The farmer is closer.'; setTimeout(()=>{if(mode==='running') status.textContent='';},1600); } }
    hazards = hazards.filter(h=>h.y<620);
    distance.textContent = Math.floor(state.distance); gapFill.style.width = state.gap+'%'; gapLabel.textContent = Math.ceil(state.gap)+'%';
    const result = GameRules.outcome(state); if (result !== 'running') end(result);
  }
  function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
  function poly(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fill();}
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function tree(x,y,s){rect(x-5*s,y-45*s,10*s,50*s,'#634037');ellipse(x,y-65*s,32*s,40*s,'#803f3d');ellipse(x-20*s,y-55*s,22*s,28*s,'#a94e3b');ellipse(x+20*s,y-59*s,22*s,30*s,'#c66b43');}
  function turkey(x,y,s=1){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,32,43,10,'#58392f55');
    [-1,-.5,0,.5,1].forEach((n,i)=>{ctx.save();ctx.rotate(n*.45);ellipse(-25+n*20,-17,14,35,['#b95737','#e0924a','#f2bd65','#d9793e','#a94938'][i]);ctx.restore();});
    ellipse(0,0,31,31,'#8b4937');ellipse(6,3,24,25,'#aa5c3b');ellipse(20,-22,17,19,'#ad603e');ellipse(25,-26,5,5,'#fff4dc');ellipse(27,-26,2.2,2.5,'#392634');poly([[35,-22],[50,-17],[35,-13]],'#f5bd55');ellipse(35,-7,3,8,'#b73834');
    rect(-13,27,4,12,'#eaa84a');rect(10,27,4,12,'#eaa84a');rect(-18,37,13,3,'#eaa84a');rect(7,37,13,3,'#eaa84a');ctx.restore();
  }
  function farmer(x,y){ctx.save();ctx.translate(x,y);ellipse(0,28,35,9,'#563b3055');rect(-18,-4,36,34,'#4d3444');ellipse(0,-17,17,19,'#e1a27b');rect(-24,-35,48,7,'#503644');rect(-14,-49,28,17,'#503644');rect(-22,4,10,28,'#6e4750');rect(13,4,10,28,'#6e4750');ctx.restore();}
  function draw(){
    const sky=ctx.createLinearGradient(0,0,0,570);sky.addColorStop(0,'#b86f62');sky.addColorStop(.5,'#efb77b');sky.addColorStop(1,'#d18052');ctx.fillStyle=sky;ctx.fillRect(0,0,1100,570);
    ellipse(830,105,58,58,'#f9d795');poly([[0,220],[140,130],[270,210],[410,135],[560,225],[720,145],[900,215],[1100,125],[1100,310],[0,310]],'#a76760');
    poly([[0,235],[170,190],[320,240],[500,180],[660,235],[840,185],[1100,230],[1100,330],[0,330]],'#a95c4e');
    for(let i=0;i<12;i++)tree(i*105+15,255+(i%3)*8,.7+(i%2)*.15);
    // Barn and silo anchor the far side of the farm.
    rect(110,188,150,100,'#984737');poly([[95,190],[185,125],[275,190]],'#603a40');rect(169,220,47,68,'#653a39');poly([[176,225],[209,282],[204,285],[173,231]],'#e8b88c');poly([[210,225],[176,282],[181,285],[213,231]],'#e8b88c');rect(70,170,31,110,'#d9ad86');ellipse(85,170,16,8,'#e9c39a');
    poly([[0,283],[1100,260],[1100,570],[0,570]],'#b86d47');poly([[360,245],[738,245],[1000,570],[95,570]],'#dfa16b');
    for(let i=0;i<7;i++){let y=260+i*49+((state.distance*2)%49);rect(0,y,1100,2,'#d7925d');}
    for(let i=0;i<7;i++){let y=270+i*50+((state.distance*2)%50);let inset=(y-245)*.5;rect(340-inset,y,8,25,'#f2c998');rect(745+inset,y,8,25,'#f2c998');}
    tree(60,380,1.5);tree(1040,390,1.7); tree(160,300,.65);tree(960,290,.75);
    hazards.forEach(h=>{ctx.save();ctx.translate(h.x,h.y);if(h.kind==='oven'){rect(-23,-26,46,48,'#6b3c40');rect(-19,-22,38,40,'#bd6550');rect(-14,-9,28,22,'#432d39');rect(-10,-18,20,3,'#f4c785');ellipse(-12,20,3,3,'#f6cc8f');}else{ctx.rotate(.6);rect(-7,-33,14,43,'#ead7bd');poly([[-7,-33],[7,-33],[7,-43],[-2,-50]],'#f9ead3');rect(-6,10,12,22,'#60393a');}ctx.restore();});
    farmer(170+state.gap*.35,490); if (!(invincible>0 && Math.floor(invincible*8)%2)) turkey(state.x,state.y,1.15);
    ctx.fillStyle='#fff0ce';ctx.font='bold 11px Arial';ctx.fillText('THE FARMER',75,535);ctx.fillText('CRANBERRY',state.x-35,state.y+65);
  }
  function frame(now){const dt = last ? Math.min((now-last)/1000,.05) : 0;last=now;if(mode==='running')update(dt);draw();requestAnimationFrame(frame);} requestAnimationFrame(frame);
})();
