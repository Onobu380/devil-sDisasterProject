let gamePaused = true;
let gameOverFlag = false;
let acquiredPowers = [];
let enemyStopTimer = null; // 敵停止タイマー（解除時刻）

const powerOptions = [
  {name:'攻撃力1.5倍', action:()=>{player.weaponLv *= 1.5}},
  {name:'攻撃力2倍', action:()=>{player.weaponLv *= 2}},
  {name:'敵の移動速度半減', action:()=>{enemies.forEach(e=>e.speed/=2)}},
  {name:'弾を貫通', action:()=>{player.pierceCount += 1}},
  {name:'敵停止', action:()=>{startEnemyStop()}},
  {name:'弾2つ発射', action:()=>{player.doubleShotCount += 1}},
  {name:'弾2連続発射', action:()=>{player.tripleShotCount += 1}}
];

function resetStage() {
  // 敵と弾をリセット
  enemies = [];
  attacks = [];
  damageTexts = [];

  // ウェーブ初期化
  wave = 0;
  treasureCount = 0;
  stageCleared = false;
  enemyStopTimer = null;

  // プレイヤー初期化
  player.x = canvas.width / 2;
  player.y = canvas.height - 40;
  player.doubleShotCount = 0;
  player.tripleShotCount = 0;
  player.pierceCount = 0;
  player.weaponLv = 100;

  // パワーアップ取得情報をリセット
  acquiredPowers = [];

  // speedBackup クリア（敵停止などの残り影響を消す）
  enemies.forEach(e => {
    if (e.speedBackup !== undefined) delete e.speedBackup;
  });

  // UIも初期化
  const powerUI = document.getElementById('powerUp');
  powerUI.style.display = 'none';
  powerUI.innerHTML = '<p>パワーアップを選択してください:</p>';
}

function startGame(){
  // mainMenu を非表示にしてゲーム画面を表示
  const mainMenu = document.getElementById('mainMenu');
  const gameScreen = document.getElementById('gameScreen');
  if(mainMenu) mainMenu.style.display = 'none';
  if(gameScreen) gameScreen.style.display = 'block';

  gamePaused = false;
  player.y = canvas.height - 40;
  player.x = canvas.width / 2;

  spawnWave();
  setInterval(autoAttack, 1000);
  loop();
}

function startEnemyStop(){
  const now = Date.now();
  enemies.forEach(e => { 
    if(e.speedBackup === undefined) e.speedBackup = e.speed; 
    e.speed = 0; 
  });
  enemyStopTimer = now + 5000; // 5秒後に解除
}

function showPowerUp(){
  gamePaused = true;
  const ui = document.getElementById('powerUp');
  ui.innerHTML = '<p>パワーアップを選択してください:</p>';
  const shuffled = powerOptions.sort(()=>0.5-Math.random()).slice(0,3);
  shuffled.forEach(p=>{
    const btn = document.createElement('button');
    btn.innerText = p.name;
    btn.onclick = ()=>{
      p.action();
      acquiredPowers.push(p.name);
      ui.style.display='none';
      gamePaused=false;
    };
    ui.appendChild(btn);
  });
  ui.style.display='block';
}

function checkCollision(a,b){return Math.hypot(a.x-b.x,a.y-b.y)<a.size+b.size;}

function update(){
  if(gamePaused || gameOverFlag) return;

  if(keys['ArrowLeft'] && player.x-player.size>0) player.x -= player.speed;
  if(keys['ArrowRight'] && player.x+player.size<canvas.width) player.x += player.speed;
  if(keys['ArrowUp'] && player.y-player.size>0) player.y -= player.speed;
  if(keys['ArrowDown'] && player.y+player.size<canvas.height) player.y += player.speed;

  // 弾移動・衝突判定
  attacks.forEach(a => a.y += a.dy);
  attacks.forEach(a => {
    enemies.forEach(e => {
      if(a.hitTargets.includes(e)) return;

      if(a.pierce > 0 && checkCollision(a,e)){
        e.hp -= a.damage;
        e.hp = Math.max(0, Math.floor(e.hp));
        a.hitTargets.push(e);

        damageTexts.push({
          x: e.x + (Math.random()-0.5)*20,
          y: e.y + (Math.random()-0.5)*10,
          dmg: a.damage,
          timer: 30
        });

        a.pierce--;
        if(e.hp <=0 && e.type==='treasure') showPowerUp();
      }
    });
  });
  attacks = attacks.filter(a=>a.pierce>0 && a.y>0);

  // 敵移動
  enemies.forEach(e => {
    if(enemyStopTimer === null){
      let dx = player.x - e.x;
      let dy = player.y - e.y;
      let dist = Math.hypot(dx, dy);
      e.x += dx/dist * e.speed;
      e.y += dy/dist * e.speed;
    }
    if(checkCollision(player,e)) gameOver();
  });

  // 敵停止解除
  if(enemyStopTimer !== null && Date.now() >= enemyStopTimer){
    enemies.forEach(e=>{
      if(e.speedBackup !== undefined){
        e.speed = e.speedBackup;
        delete e.speedBackup;
      }
    });
    enemyStopTimer = null;
  }

  // 敵削除・ウェーブ処理
  enemies = enemies.filter(e=>e.hp>0);
if(enemies.length===0){
  wave++;
  if(wave<waves.length) spawnWave();
  else {
    // ★ ゲームクリア時の処理
    gamePaused = true;
    
    // ゲーム画面を非表示にする
    const gameScreen = document.getElementById('gameScreen');
    if(gameScreen) gameScreen.style.display = 'none';
    
    // ゲームクリアUIを表示
    const gameClear = document.getElementById('gameClear');
    if(gameClear) gameClear.style.display = 'block';
    
    // ステージ2解放
    if (typeof unlockStage2 === 'function') unlockStage2();
  }
}
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // プレイヤー
  ctx.fillStyle='blue';
  ctx.beginPath();
  ctx.arc(player.x,player.y,player.size,0,Math.PI*2);
  ctx.fill();

  // 弾
  ctx.fillStyle='yellow';
  attacks.forEach(a=>{
    ctx.beginPath();
    ctx.arc(a.x,a.y,a.size,0,Math.PI*2);
    ctx.fill();
  });

  // 敵
  enemies.forEach(e=>{
    ctx.fillStyle=e.type==='smallDemon'?'red':e.type==='mediumDemon'?'orange':e.type==='boss'?'purple':'gold';
    ctx.beginPath();
    ctx.arc(e.x,e.y,e.size,0,Math.PI*2);
    ctx.fill();

    const barWidth=e.size*2, barHeight=4, barX=e.x-barWidth/2, barY=e.y-e.size-10;
    ctx.fillStyle='black'; ctx.fillRect(barX,barY,barWidth,barHeight);
    ctx.fillStyle='lime'; ctx.fillRect(barX,barY,barWidth*(e.hp/e.maxHp),barHeight);
    ctx.fillStyle='white'; ctx.font='12px sans-serif'; ctx.textAlign='center';
    ctx.fillText(`${e.hp}/${e.maxHp}`, e.x, barY-2);
  });

  // 取得済パワーアップ（左下、敵停止除外）
  ctx.fillStyle='white';
  ctx.font='16px sans-serif';
  ctx.textAlign='left';
  let startY = canvas.height - 20;
  const counts = {};
  acquiredPowers.forEach(p=>{
    if(p!=='敵停止') counts[p] = (counts[p]||0)+1;
  });
  Object.keys(counts).forEach((key,i)=>ctx.fillText(`${key} ×${counts[key]}`,10,startY-i*18));

  // 敵停止カウント（右上）
  if(enemyStopTimer !== null){
    const secondsLeft = Math.ceil((enemyStopTimer - Date.now())/1000);
    ctx.fillStyle = 'white';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`⏱ ${secondsLeft}s`, canvas.width-10, 50);
  }

  // ダメージ表示
  damageTexts.forEach(dt=>{
    ctx.fillStyle='red';
    ctx.font='16px sans-serif';
    ctx.textAlign='center';
    ctx.fillText(dt.dmg, dt.x, dt.y);
    dt.y -= 0.5;
    dt.timer--;
  });
  damageTexts = damageTexts.filter(dt=>dt.timer>0);
}

const backFromClearBtn = document.getElementById('backToMenuFromClear');
backFromClearBtn.onclick = () => {
  const gameClear = document.getElementById('gameClear');
  if(gameClear) gameClear.style.display = 'none';
  
  const mainMenu = document.getElementById('mainMenu');
  if(mainMenu) mainMenu.style.display = 'block';
  
  gamePaused = true;
};

function gameOver(){gameOverFlag=true; alert('ゲームオーバー！'); location.reload();}
function loop(){update(); draw(); requestAnimationFrame(loop);}
