let currentStage = 1;

const backBtn = document.getElementById('backToMenu');
backBtn.onclick = () => {
  // ゲーム画面を非表示にしてメニューを表示
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('mainMenu').style.display = 'block';
  
  backBtn.style.display = 'none'; // ボタン非表示

  // ステージ1クリア済みなら右矢印を表示
  if(currentStage === 1){
    unlockStage2();
  }
};

// ステージ1開始
let autoAttackInterval = null;

function startStage1() {
  // まずリセット
  resetStage();

  // 古い autoAttack を止める
  if(autoAttackInterval) clearInterval(autoAttackInterval);

  // 敵を最初に出す
  spawnWave();

  // 弾の自動攻撃を開始
  autoAttackInterval = setInterval(autoAttack, 1000);

  // ゲーム再開
  gamePaused = false;

  // 描画・更新ループ開始（ループ中は gamePaused で処理制御）
  loop();
}

function startStage2() {
  resetStage();

  if (autoAttackInterval) clearInterval(autoAttackInterval);
  autoAttackInterval = setInterval(autoAttack, 1000);

  spawnWave();

  gamePaused = false;
  loop();
}


// 初期化時にボタンを作成
function createStageButtons() {
  const menu = document.getElementById('mainMenu');
  if (!menu) return;

  // ステージ1ボタン
  let stageBtn = document.createElement('button');
  stageBtn.id = 'stageBtn';
  stageBtn.innerText = 'ステージ1に挑戦';
  stageBtn.onclick = () => startStage1();
  menu.appendChild(stageBtn);

  // 右矢印ボタン（ステージ2へ）
  let rightArrow = document.createElement('button');
  rightArrow.id = 'rightArrow';
  rightArrow.innerText = '➡';
  rightArrow.style.display = 'none';
  rightArrow.style.marginLeft = '10px';
  rightArrow.onclick = () => goToStage2();
  menu.appendChild(rightArrow);

  // 左矢印ボタン（ステージ1へ戻る）
  let leftArrow = document.createElement('button');
  leftArrow.id = 'leftArrow';
  leftArrow.innerText = '⬅';
  leftArrow.style.display = 'none';
  leftArrow.style.marginRight = '10px';
  leftArrow.onclick = () => backToStage1();
  menu.insertBefore(leftArrow, stageBtn);
}

// ステージ1クリアで右矢印を表示
function unlockStage2() {
  const rightArrow = document.getElementById('rightArrow');
  if (rightArrow) rightArrow.style.display = 'inline-block';
}

// 右矢印ボタンでステージ2へ
function goToStage2() {
  currentStage = 2;
  const stageBtn = document.getElementById('stageBtn');
  stageBtn.innerText = 'ステージ2に挑戦';
  stageBtn.onclick = () => startStage2();

  document.getElementById('rightArrow').style.display = 'none';
  document.getElementById('leftArrow').style.display = 'inline-block';
}

// 左矢印でステージ1に戻る
function backToStage1() {
  currentStage = 1;
  const stageBtn = document.getElementById('stageBtn');
  stageBtn.innerText = 'ステージ1に挑戦';
  stageBtn.onclick = () => startStage1();

  document.getElementById('leftArrow').style.display = 'none';
  const rightArrow = document.getElementById('rightArrow');
  if (rightArrow) rightArrow.style.display = 'inline-block';
}

// 初期化
createStageButtons();
