const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 600;
canvas.height = window.innerHeight;
window.addEventListener('resize', ()=>{canvas.height = window.innerHeight;});

const player = { 
  x:300, y:canvas.height-40, size:20, speed:2, level:1, weaponLv:100,
  doubleShotCount:0, tripleShotCount:0, pierceCount:0
};

const keys = {};
document.addEventListener('keydown', e=>keys[e.key]=true);
document.addEventListener('keyup', e=>keys[e.key]=false);
