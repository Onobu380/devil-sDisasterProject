let attacks = [];
let damageTexts = [];

function autoAttack(){
  if(gameOverFlag || gamePaused) return;

  const shots = [];
  const hSpacing = 25;
  const vSpacing = 20;
  const cols = 1 + player.doubleShotCount;  // 列数
  const rows = 1 + player.tripleShotCount;  // 連続発射
  const pierceLimit = 1 + player.pierceCount; // 貫通数

  for(let r=0; r<rows; r++){
    const yOffset = player.y - player.size - 2 - r*vSpacing;
    for(let c=0; c<cols; c++){
      const xOffset = (c - (cols-1)/2) * hSpacing;
      shots.push({
        x: player.x + xOffset,
        y: yOffset,
        dy: -4,
        size: 8,
        damage: player.weaponLv,
        pierce: pierceLimit,
        hitTargets: []
      });
    }
  }

  attacks.push(...shots);
}
