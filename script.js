let player = {
  xp: 0,
  level: 1,
  xpToNextLevel: 100,
  coins: 0,
  questsCompleted: 0,
  questClicks: 0,
  miniGamesWon: 0,
  miniGamesLost: 0,
  luckyStreak: 0,
  zonesUnlocked: 0,
  stats: { force: 10, intelligence: 10, speed: 10 }
};

// ------------------------
// Fonctions principales
// ------------------------

function completeQuest(amount, button) {
  player.xp += amount;
  player.questsCompleted++;
  player.questClicks++;
  button.parentElement.remove();

  if (player.questsCompleted === 1) unlockAchievement(1);
  if (player.questClicks >= 1000) unlockAchievement(15);

  while (player.xp >= player.xpToNextLevel) {
    player.xp -= player.xpToNextLevel;
    player.level++;
    player.xpToNextLevel += 50;

    player.coins += 10;
    updateCoinsUI();

    // Mettre à jour UI à chaque level-up pour voir la barre XP pleine
    updateUI(); 

    showLevelUp(player.level);
    levelUpStats();
    updateMap();
    checkOtherAchievements();
}


  if (Math.random() < 0.3) startMiniGame();
  triggerRandomEvent();
  updateUI();
}

// ------------------------
// Animation Level Up
// ------------------------
function showLevelUp(newLevel) {
  const overlay = document.getElementById("levelup-overlay");
  const text = document.getElementById("levelup-text");
  const progress = document.getElementById("levelup-progress");
  const canvas = document.getElementById("levelup-canvas");
  const ctx = canvas.getContext("2d");

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  overlay.style.display = "flex";
  text.textContent = `Bravo ! Niveau ${newLevel} !`;
  text.style.opacity = 1;
  progress.style.width = "0%";

  const particles = [];
  const colors = ["#ffeb3b","#ff5722","#4caf50","#2196f3","#e91e63"];
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random()-0.5)*5,
      vy: (Math.random()-0.5)*5,
      alpha: 1
    });
  }

  function animateParticles() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    particles.forEach(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.01;
      if(p.alpha<=0) return;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
      ctx.fill();
    });
  }

  let frames = 0;
  const maxFrames = 120;
  const anim = setInterval(()=>{
    animateParticles();
    frames++;
    progress.style.width = (frames / maxFrames * 100) + "%";
    if(frames >= maxFrames){
      clearInterval(anim);
      overlay.style.display = "none";
      text.style.opacity = 0;
      progress.style.width = "0%";
    }
  },16);
}

// ------------------------
// Mettre à jour l'UI
// ------------------------
function updateUI() {
  document.getElementById("level").textContent = "Niveau : " + player.level;
  document.getElementById("xp-text").textContent = `XP : ${player.xp} / ${player.xpToNextLevel}`;
  document.getElementById("xp-progress").style.width = (player.xp / player.xpToNextLevel * 100) + "%";
  document.getElementById("stat-force").textContent = player.stats.force;
  document.getElementById("stat-intelligence").textContent = player.stats.intelligence;
  document.getElementById("stat-speed").textContent = player.stats.speed;
  updateCoinsUI();
}

function updateCoinsUI() {
  document.getElementById("coins-display").textContent = player.coins;

  if (player.coins >= 100) unlockAchievement(5);
  if (player.coins >= 500) unlockAchievement(8);
  if (player.coins >= 10000) unlockAchievement(12);
}

// ------------------------
// Ajouter une nouvelle quête
// ------------------------
function addQuest() {
  const name = document.getElementById("quest-name").value;
  const categorySelect = document.getElementById("quest-category");
  const xpValue = parseInt(categorySelect.value);
  const categoryText = categorySelect.options[categorySelect.selectedIndex].text.split(" ")[0];

  if(!name || isNaN(xpValue) || xpValue <= 0){
    showMessage("⚠️ Remplis correctement le nom de la quête !","error");
    return;
  }

  const questList = document.getElementById("quest-list");
  const questDiv = document.createElement("div");
  questDiv.innerHTML = `<p><strong>${name}</strong> (${categoryText} + ${xpValue} XP) <button onclick="completeQuest(${xpValue}, this)">Accomplir</button></p>`;
  questList.appendChild(questDiv);

  document.getElementById("quest-name").value = "";
  categorySelect.selectedIndex = 0;
}

// ------------------------
// Zones / Carte
// ------------------------
const totalZones = 10;
const levelsPerZone = 50;
const zonesContainer = document.getElementById("zones-container");

for (let i = 1; i <= totalZones; i++) {
  const zoneDiv = document.createElement("div");
  zoneDiv.classList.add("zone");
  zoneDiv.textContent = `Zone ${i}`;
  zoneDiv.dataset.level = i * levelsPerZone;
  zoneDiv.addEventListener("click", () => openTown(i));
  zonesContainer.appendChild(zoneDiv);
}

function updateMap() {
  document.querySelectorAll(".zone").forEach(zone => {
    if (player.level >= parseInt(zone.dataset.level)) zone.classList.add("unlocked");
    else zone.classList.remove("unlocked");
  });
}

function openTown(zoneNumber) {
  if (player.level >= zoneNumber * levelsPerZone) {
    const overlay = document.getElementById("town-overlay");
    const name = document.getElementById("town-name");
    const content = document.getElementById("town-content");

    overlay.style.display = "flex";
    name.textContent = `Ville de la Zone ${zoneNumber}`;
    content.innerHTML = "";

    const zoneBackgrounds = ["🏰 Château médiéval","🏘️ Village tranquille","🌲 Forêt enchantée",
      "🏞️ Montagne mystérieuse","🏜️ Désert ancien","🌉 Pont flottant","🏖️ Plage paradisiaque","🌌 Cité céleste","🏯 Temple ancien","🌋 Volcan actif"];

    const bgText = document.createElement("div");
    bgText.textContent = zoneBackgrounds[zoneNumber - 1];
    content.appendChild(bgText);

    for (let i = 0; i < 20; i++) {
      const star = document.createElement("div");
      star.classList.add("star");
      star.style.top = Math.random() * 100 + "%";
      star.style.left = Math.random() * 100 + "%";
      star.style.animationDuration = (1 + Math.random() * 2) + "s";
      content.appendChild(star);
    }

    if (player.zonesUnlocked < zoneNumber) player.zonesUnlocked = zoneNumber;
    if (player.zonesUnlocked >= 1) unlockAchievement(4);
    if (player.zonesUnlocked >= 3) unlockAchievement(9);
    if (player.zonesUnlocked >= 10) unlockAchievement(10);
  }
}

function closeTown() { document.getElementById("town-overlay").style.display = "none"; }

// ------------------------
// Stats
// ------------------------
function levelUpStats(){
  const keys = Object.keys(player.stats);
  const statToIncrease = keys[Math.floor(Math.random()*keys.length)];
  player.stats[statToIncrease] += 1;
}

// ------------------------
// Mini-jeu
// ------------------------
function startMiniGame() {
  const overlay = document.getElementById("minigame-overlay");
  const monster = document.getElementById("monster");
  const hpDisplay = document.getElementById("monster-hp");

  let monsterHP = 10;
  hpDisplay.textContent = monsterHP;
  overlay.style.display="flex";

  monster.onclick = function(){
    monsterHP--;
    hpDisplay.textContent = monsterHP;
    if(monsterHP <= 0){
      overlay.style.display="none";
      gainMiniGameReward(true, false);
    }
  };
}

function closeMiniGame(){ document.getElementById("minigame-overlay").style.display="none"; }

function playMiniGame() {
  const luckyWin = Math.random() < 0.3;
  if (luckyWin) { player.luckyStreak++; gainMiniGameReward(true, true); }
  else { const win = Math.random() < 0.5; if(win) gainMiniGameReward(true,false); else gainMiniGameReward(false,false); }
}

function gainMiniGameReward(success, isLucky) {
  if(success){
    const xpGain = 20 + Math.floor(Math.random()*10);
    player.xp += xpGain;
    player.stats.force += 1;
    player.stats.intelligence += 1;
    player.stats.speed += 1;
    player.coins += 10;

    updateUI();
    showMessage(`🎉 Monstre vaincu ! +${xpGain} XP, +1 stats, +10 pièces !`, "success");

    player.miniGamesWon++;
    if(player.miniGamesWon === 1) unlockAchievement(3);
    if(player.miniGamesWon === 5) unlockAchievement(7);
    if(player.miniGamesWon >= 10 && player.miniGamesLost === 0) unlockAchievement(13);
    if(isLucky && player.luckyStreak >= 3) unlockAchievement(16);
  } else {
    player.miniGamesLost++;
    player.luckyStreak = 0;
    showMessage("💀 Défaite... essaie encore !","error");
  }
}

// ------------------------
// Achievements
// ------------------------
let achievements = [
  { id: 1, name: "Première quête", condition: "Accomplir une quête", unlocked: false },
  { id: 2, name: "Apprenti", condition: "Atteindre le niveau 5", unlocked: false },
  { id: 3, name: "Guerrier novice", condition: "Gagner un mini-jeu", unlocked: false },
  { id: 4, name: "Explorateur", condition: "Débloquer la première zone", unlocked: false },
  { id: 5, name: "Première fortune", condition: "Obtenir 100 pièces", unlocked: false },
  { id: 6, name: "Vétéran", condition: "Atteindre le niveau 10", unlocked: false },
  { id: 7, name: "Champion local", condition: "Gagner 5 mini-jeux", unlocked: false },
  { id: 8, name: "Trésor caché", condition: "Atteindre 1000 pièces", unlocked: false },
  { id: 9, name: "Voyageur", condition: "Débloquer 3 zones", unlocked: false },
  { id: 10, name: "Maître des terres", condition: "Débloquer toutes les zones (10/10)", unlocked: false },
  { id: 11, name: "Héros du peuple", condition: "Atteindre le niveau 20", unlocked: false },
  { id: 12, name: "Millionnaire", condition: "Obtenir 10000 pièces", unlocked: false },
  { id: 13, name: "Invaincu", condition: "Gagner 10 mini-jeux sans en perdre", unlocked: false },
  { id: 14, name: "Légende vivante", condition: "Atteindre le niveau max (Level 1000)", unlocked: false },
  { id: 15, name: "Cliqueteur fou", condition: "Cliquer 1000 fois sur les boutons de quête", unlocked: false },
  { id: 16, name: "Chanceux", condition: "Obtenir un mini-jeu 3 fois d’affilée grâce au 30% de chance", unlocked: false }
];

function unlockAchievement(id) {
  const achievement = achievements.find(a => a.id === id);
  if(achievement && !achievement.unlocked){
    achievement.unlocked = true;
    showAchievementMessage(achievement);
    updateAchievementsUI();
  }
}

function showAchievementMessage(achievement) {
  const container = document.getElementById("game-messages");
  const msg = document.createElement("div");
  msg.classList.add("message","achievement");
  msg.innerHTML = `<strong>🏆 ${achievement.name}</strong><br>${achievement.condition}`;
  container.appendChild(msg);
  setTimeout(()=>{ container.removeChild(msg); },4000);
}

function updateAchievementsUI() {
  const list = document.getElementById("achievements-list");
  list.innerHTML = "";
  const unlockedCount = achievements.filter(a=>a.unlocked).length;
  const total = achievements.length;

  const progressContainer = document.createElement("div");
  progressContainer.classList.add("achievement-progress");
  progressContainer.innerHTML = `
    <p><strong>Succès :</strong> ${unlockedCount} / ${total}</p>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${(unlockedCount/total)*100}%"></div>
    </div>`;
  list.appendChild(progressContainer);

  achievements.forEach(a=>{
    const item = document.createElement("div");
    item.classList.add("achievement-item");
    item.innerHTML = a.unlocked ? `✅ <strong>${a.name}</strong><br><small>${a.condition}</small>` : `❌ <strong>${a.name}</strong><br><small>${a.condition}</small>`;
    item.style.opacity = a.unlocked ? "1" : "0.6";
    list.appendChild(item);
  });
}

// ------------------------
// Messages HTML
// ------------------------
function showMessage(text,type="info"){
  const container = document.getElementById("game-messages");
  const msg = document.createElement("div");
  msg.classList.add("message",type);
  msg.textContent = text;
  container.appendChild(msg);
  setTimeout(()=>{ container.removeChild(msg); },3000);
}

// ------------------------
// Événements aléatoires
// ------------------------
function triggerRandomEvent(){
  if(Math.random()<0.1){
    player.xp += 10;
    updateUI();
    showMessage("✨ Événement aléatoire ! +10 XP","info");
  }
}

// ------------------------
// Initialisation
// ------------------------
updateUI();
updateMap();
updateAchievementsUI();
