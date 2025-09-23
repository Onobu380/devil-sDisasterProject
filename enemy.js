let enemies = [];
let wave = 0;
let treasureCount = 0;

const waves = [
  {type:'smallDemon', count:5, speed:0.5/3},
  {type:'smallDemon', count:8, speed:0.5/3},
  {type:'mediumDemon', count:5, speed:0.7/3},
  {type:'boss', count:1, speed:0.3/3}
];

function spawnWave(){
  if(wave>=waves.length) return;
  const w = waves[wave];
  enemies = [];
  for(let i=0;i<w.count;i++){
    let baseHp = 100 + wave*10;
    enemies.push({
      x: Math.random()*(canvas.width-40)+20,
      y: Math.random()*canvas.height/2,
      size:20, hp:baseHp, maxHp:baseHp, speed:w.speed, speedBackup:undefined, type:w.type
    });
  }
  treasureCount++;
  let treasureHp = 500 * Math.pow(2, treasureCount-1);
  enemies.push({
    x: Math.random()*(canvas.width-40)+20,
    y: Math.random()*canvas.height/2,
    size:20, hp:treasureHp, maxHp:treasureHp, speed:w.speed, speedBackup:undefined, type:'treasure'
  });
}
