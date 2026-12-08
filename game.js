'use strict';

const loadMessage = document.querySelector('#load-message');
const loadError = 'Scout’s race couldn’t load. Reload to try again.';

if (window.Phaser) {
  document.fonts.load('400 18px "Patrick Hand"').then(startGame, startGame);
} else {
  loadMessage.textContent = loadError;
}

function startGame() {
  const width = 360;
  const height = 600;
  const caneX = width / 2;
  const scoutY = 200;
  const scoutMuzzleY = 0.57;
  const laneX = [caneX - 49, caneX + 49];
  const scoutSpeed = 76;
  const caneScrollSpeed = scoutSpeed * 4;
  const roundDuration = 15;
  const finish = scoutSpeed * roundDuration;
  const losingLead = 36;
  const opponentSpawnGap = 295;
  const presentSpeed = 320;
  const presentDropOffset = 26;
  const presentHitRadius = 16;
  const dropCooldown = 0.28;
  const shaftCenterX = 64;
  const cardCaneCenter = 72 / 596;
  const shaftWidthRatio = 118 / 113;
  const cardShaftPhase = 25;
  const takeoffDuration = 1.1;
  const shaftBlendStart = 0.6;
  const hookAboveGoal = 90;
  const openingRaces = [
    { speedBonus: 52, spawnInterval: 1.47 },
    { speedBonus: 76, spawnInterval: 1.04 }
  ];
  const firstPatternLevel = openingRaces.length + 1;
  const minDropGap = dropCooldown + 0.12;
  const maxOpponentSpeedBonus = 275;
  const catSpeed = 150;
  const truckSpeed = 163;
  const speedVariation = 6;
  const artwork = ['candy-cane-shaft', 'candy-cane-top', 'scout', 'cat', 'mail-truck', 'present', 'bone'];
  const card = document.querySelector('#card');
  const cardCane = document.querySelector('#card-cane');
  const cardScout = document.querySelector('#card-scout');
  const race = document.querySelector('#race');
  const stage = document.querySelector('#stage');
  const levelLabel = document.querySelector('#level');
  const progress = document.querySelector('#progress');
  const overlay = document.querySelector('#overlay');
  const start = document.querySelector('#start');
  const nextLevel = document.querySelector('#next-level');
  const outcome = document.querySelector('#outcome');
  const victoryArt = document.querySelector('#victory');
  const defeatArt = document.querySelector('#defeat');
  const tutorial = document.querySelector('#tutorial');
  const touchTutorial = tutorial.querySelector('.touch-controls');
  const keyboardTutorial = tutorial.querySelector('.keyboard-controls');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  class ClimbScene extends Phaser.Scene {
    preload() {
      for (const key of artwork) this.load.image(key, key + '.png');
    }

    create() {
      if (!artwork.every((key) => this.textures.exists(key))) {
        loadMessage.textContent = loadError;
        return;
      }

      this.bone = this.addRaceImage('bone', 132).setVisible(false);
      const wiggleAngle = reducedMotion.matches ? 15 : 24;
      this.bone.setAngle(-wiggleAngle);
      this.tweens.add({
        targets: this.bone,
        angle: wiggleAngle,
        scale: this.bone.scale * (reducedMotion.matches ? 1 : 1.12),
        duration: reducedMotion.matches ? 350 : 210,
        ease: 'Sine.InOut',
        yoyo: true,
        repeat: -1
      });
      this.scout = this.add.image(0, 0, 'scout').setOrigin(0.5, 0.92).setDepth(2);
      this.opponents = [];
      this.presents = [];
      this.practiceScroll = 0;
      this.resetLevel(0);
      this.state = 'ready';

      start.disabled = false;
      this.bindControls(this.game.canvas);
    }

    beginTakeoff() {
      const scoutOpacity = Number(getComputedStyle(cardScout).opacity);
      cardScout.style.opacity = scoutOpacity;
      card.setAttribute('data-taking-off', '');

      const cardRect = card.getBoundingClientRect();
      const caneRect = cardCane.getBoundingClientRect();
      const scoutRect = cardScout.querySelector('img').getBoundingClientRect();
      const canvasRect = this.game.canvas.getBoundingClientRect();
      const pixelsPerUnit = canvasRect.width / width;

      this.scout.setScale(scoutRect.width / (this.scout.width * pixelsPerUnit));
      const caneScale = caneRect.width / (596 * pixelsPerUnit) * shaftWidthRatio;
      const shaftHeight = this.textures.getFrame('candy-cane-shaft').height;
      this.tileHeight = Math.round(shaftHeight * caneScale);
      const tileScale = this.tileHeight / shaftHeight;
      const caneLeft = caneX - shaftCenterX * tileScale;
      this.hook = this.add.image(caneLeft, 0, 'candy-cane-top').setOrigin(0).setScale(tileScale);
      this.shaft = Array.from({ length: Math.ceil(height / this.tileHeight) + 1 }, () =>
        this.add.image(caneLeft, 0, 'candy-cane-shaft').setOrigin(0).setScale(tileScale)
      );

      start.disabled = true;
      race.removeAttribute('aria-hidden');
      stage.focus({ preventScroll: true });
      card.setAttribute('aria-hidden', 'true');

      document.body.classList.add('taking-off');
      this.takeoff = {
        elapsed: 0,
        reduced: reducedMotion.matches,
        pixelsPerUnit,
        scoutOpacity,
        shaftOffset: cardShaftPhase * tileScale,
        fall: window.innerHeight - cardRect.top,
        caneX: canvasRect.left + caneX * pixelsPerUnit - caneRect.width * cardCaneCenter - caneRect.left,
        caneY: canvasRect.top - caneRect.height * 0.24 - caneRect.top,
        scoutX: canvasRect.left + this.scoutArtX() * pixelsPerUnit - scoutRect.width / 2 - scoutRect.left,
        scoutY: canvasRect.top + scoutY * pixelsPerUnit - scoutRect.height * this.scout.originY - scoutRect.top
      };
      this.scout.setVisible(false);
      this.state = 'takeoff';
      this.drawTakeoff(0);
    }

    drawTakeoff(seconds) {
      const takeoff = this.takeoff;
      takeoff.elapsed += seconds;
      const progress = Math.min(1, takeoff.elapsed / takeoffDuration);
      const glide = Phaser.Math.Easing.Sine.InOut(progress);
      const rise = takeoff.reduced ? glide : Phaser.Math.Easing.Back.InOut(progress, 0.6);
      const center = Phaser.Math.Easing.Sine.InOut(Math.min(1, progress / 0.78));
      const paperReveal = Phaser.Math.Easing.Sine.InOut(Math.min(1, progress / 0.76));
      const blendDuration = 1 - shaftBlendStart;
      const blend = Math.max(0, (progress - shaftBlendStart) / blendDuration);
      const shaftReveal = Phaser.Math.Easing.Sine.InOut(blend);
      const shaftAlpha = Phaser.Math.Easing.Sine.Out(blend);
      const lean = takeoff.reduced ? 0 : -7 * Math.sin(Math.PI * progress);

      // Match the landing stripes as the repeating shaft accelerates into practice.
      const scroll = caneScrollSpeed * takeoffDuration * blendDuration * Math.pow(blend, 3) / 3;
      this.practiceScroll = takeoff.shaftOffset + scroll;
      const caneY = takeoff.caneY * center + scroll * takeoff.pixelsPerUnit;
      card.style.setProperty('--card-fall', takeoff.fall * progress * progress + 'px');
      card.style.setProperty('--card-copy-opacity', 1 - glide);
      card.style.setProperty('--card-paper-opacity', 1 - paperReveal);
      stage.style.setProperty('--paper-opacity', paperReveal);
      cardCane.style.transform = 'translate(' + takeoff.caneX * center + 'px, ' + caneY + 'px)';
      cardCane.style.opacity = 1 - shaftReveal;
      cardScout.style.transform = 'translate(' + takeoff.scoutX * center + 'px, ' + takeoff.scoutY * rise + 'px) rotate(' + lean + 'deg)';
      cardScout.style.opacity = takeoff.scoutOpacity + (1 - takeoff.scoutOpacity) * glide;
      this.draw();
      for (const tile of this.shaft) tile.setAlpha(shaftAlpha);

      if (progress === 1) {
        card.hidden = true;
        document.body.classList.remove('taking-off');
        stage.style.removeProperty('--paper-opacity');
        this.scout.setVisible(true);
        this.beginLevel(0);
      }
    }

    resetLevel(level) {
      for (const entity of [...this.opponents, ...this.presents]) entity.sprite.destroy();
      this.level = level;
      this.climb = 0;
      this.lane = level === 0 ? 1 : 0;
      this.scoutX = laneX[this.lane];
      this.opponents = [];
      this.presents = [];
      const opening = openingRaces[level - 1];
      const patternLevel = Math.max(0, level - firstPatternLevel);
      this.opponentSpeedBonus = opening?.speedBonus ?? Math.min(78 + 10 * patternLevel, maxOpponentSpeedBonus);
      this.plannedSpawns = level < firstPatternLevel ? null : this.planSpawns(patternLevel);
      this.spawnIn = opening ? Phaser.Math.FloatBetween(0.28, 0.88) : 0;
      this.dropIn = 0;
      this.gesture = null;
      this.lesson = 'left';
      levelLabel.textContent = level === 0 ? 'Practice' : 'Level ' + level;
      progress.value = 0;
      progress.hidden = level === 0;
    }

    beginLevel(level) {
      this.resetLevel(level);
      this.state = 'playing';
      race.setAttribute('data-started', '');
      tutorial.hidden = level !== 0;
      overlay.hidden = true;
      outcome.textContent = '';
      if (level === 0) {
        stage.setAttribute('aria-describedby', 'tutorial');
        this.setTutorial('← Swipe', 'Press ←');
      } else {
        stage.removeAttribute('aria-describedby');
      }
      stage.focus({ preventScroll: true });
      this.draw();
    }

    setTutorial(touch, keyboard = touch) {
      touchTutorial.textContent = touch;
      keyboardTutorial.textContent = keyboard;
    }

    bindControls(canvas) {
      canvas.addEventListener('pointerdown', (event) => {
        if (this.state !== 'playing' || !event.isPrimary || event.button !== 0) return;
        this.gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
        canvas.setPointerCapture(event.pointerId);
      });

      canvas.addEventListener('pointermove', (event) => this.moveGesture(event));
      canvas.addEventListener('pointerup', (event) => {
        this.moveGesture(event);
        if (this.gesture?.id !== event.pointerId) return;
        if (!this.gesture.moved) this.dropPresent();
        this.gesture = null;
      });
      canvas.addEventListener('lostpointercapture', (event) => {
        if (this.gesture?.id === event.pointerId) this.gesture = null;
      });

      document.addEventListener('pointerdown', () => {
        this.canAdvanceOnClick = this.state === 'won';
      });
      document.addEventListener('click', (event) => {
        if (this.state === 'ready') {
          this.beginTakeoff();
          return;
        }
        if (this.state !== 'won') return;
        if (this.canAdvanceOnClick || event.target === nextLevel) {
          this.beginLevel(this.level + 1);
        } else {
          nextLevel.focus({ preventScroll: true });
        }
      });

      stage.addEventListener('keydown', (event) => {
        if (this.state !== 'playing' || !['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) return;
        event.preventDefault();
        if (event.key === ' ') {
          if (!event.repeat) this.dropPresent();
        } else {
          this.changeLane(event.key === 'ArrowLeft' ? 0 : 1);
        }
      });
    }

    moveGesture(event) {
      const gesture = this.gesture;
      if (gesture?.id !== event.pointerId) return;

      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (Math.hypot(dx, dy) > 14) gesture.moved = true;
      if (Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy)) {
        this.changeLane(dx < 0 ? 0 : 1);
      }
    }

    changeLane(lane) {
      this.lane = lane;
      if (this.level !== 0) return;

      if (this.lesson === 'left' && lane === 0) {
        this.lesson = 'right';
        this.setTutorial('Swipe →', 'Press →');
      } else if (this.lesson === 'right' && lane === 1) {
        this.lesson = 'drop';
        this.opponents.push({ lane, climb: -205, speed: 0, sprite: this.addRaceImage('cat', 44) });
        this.setTutorial('Tap to drop a present', 'Press Space to drop a present');
      }
    }

    dropPresent() {
      if (this.state !== 'playing' || this.dropIn > 0) return;
      if (this.level === 0 && this.lesson !== 'drop') return;
      const sprite = this.addRaceImage('present', 20);
      this.presents.push({ lane: this.lane, climb: this.climb - presentDropOffset, sprite });
      this.dropIn = dropCooldown;
    }

    update(_time, delta) {
      const seconds = Math.min(delta, 50) / 1000;

      if (this.state === 'takeoff') {
        this.drawTakeoff(seconds);
        return;
      }
      if (this.state === 'between') {
        this.resumeIn -= seconds;
        if (this.resumeIn <= 0) this.beginLevel(1);
      }
      if (this.state !== 'playing') return;

      this.scoutX += (laneX[this.lane] - this.scoutX) * Math.min(1, seconds * 16);
      this.dropIn -= seconds;
      if (this.level === 0) {
        this.practiceScroll = (this.practiceScroll + caneScrollSpeed * seconds) % this.tileHeight;
        this.updatePractice(seconds);
        this.draw();
        return;
      }

      const previousClimb = this.climb;
      this.climb += scoutSpeed * seconds;
      if (this.plannedSpawns) {
        this.spawnPlannedOpponents(previousClimb);
      } else {
        this.spawnIn -= seconds;
        if (this.spawnIn <= 0) this.spawnRandomOpponent();
      }

      this.moveRacers(seconds);
      const winner = this.raceWinner(seconds, previousClimb);
      if (winner === 'scout') this.climb = finish;
      progress.value = Math.min(100, this.climb / finish * 100);
      this.draw();
      if (winner) this.finishLevel(winner === 'scout');
    }

    updatePractice(seconds) {
      if (this.lesson !== 'drop' || seconds === 0) return;

      const cat = this.opponents[0];
      cat.speed = Math.min(95, Math.max(0, -75 - cat.climb) / seconds);
      this.moveRacers(seconds);
      if (this.opponents.length === 0) {
        this.setTutorial('Nice shot!');
        this.state = 'between';
        this.resumeIn = 0.85;
        this.gesture = null;
      }
    }

    chooseOpponent(lane) {
      const truck = Phaser.Math.Between(0, 1) === 1;
      const speed = (truck ? truckSpeed : catSpeed) + this.opponentSpeedBonus + Phaser.Math.FloatBetween(-speedVariation, speedVariation);
      return { lane, truck, speed };
    }

    addOpponent({ lane, truck, speed }, climb) {
      const sprite = truck ? this.addRaceImage('mail-truck', 63) : this.addRaceImage('cat', 44);
      this.opponents.push({ lane, climb, speed, sprite });
    }

    spawnRandomOpponent() {
      const lane = Phaser.Math.Between(0, laneX.length - 1);
      this.addOpponent(this.chooseOpponent(lane), this.climb - opponentSpawnGap);
      const interval = openingRaces[this.level - 1].spawnInterval;
      this.spawnIn += interval * Phaser.Math.FloatBetween(0.65, 1.35);
    }

    planSpawns(patternLevel) {
      const spawns = [];
      const groupCount = 8;
      const opponentCount = Math.min(30, 14 + patternLevel + Math.min(4, patternLevel));
      const baseGroupSize = Math.floor(opponentCount / groupCount);
      const largerGroupCount = opponentCount % groupCount;
      const finaleCount = baseGroupSize + (largerGroupCount > 0 ? 1 : 0) + 2;
      const latestDropGap = presentDropOffset - presentHitRadius;
      const slowestSpeed = catSpeed + this.opponentSpeedBonus - speedVariation;
      const firstDeadline = 0.35 + (opponentSpawnGap - latestDropGap) / (slowestSpeed - scoutSpeed);
      const span = roundDuration - 0.8 - firstDeadline;
      const groupRecoveryGap = 0.16;
      const gapLimit = (span - groupRecoveryGap * (groupCount - 1)) / (opponentCount - 1);
      const withinGroupGap = Phaser.Math.Clamp(0.72 - patternLevel * 0.025, minDropGap, gapLimit);
      const betweenGroupGap = (span - withinGroupGap * (opponentCount - groupCount)) / (groupCount - 1);
      const switchChance = Math.min(0.9, 0.5 + patternLevel * 0.02);
      const timingJitter = 0.06;
      const finaleDeadline = roundDuration - 0.3 + Phaser.Math.FloatBetween(-timingJitter, timingJitter);

      let deadline = firstDeadline;
      for (let group = 0; group < groupCount; group++) {
        const groupSize = baseGroupSize + (group >= groupCount - largerGroupCount ? 1 : 0);
        const alternate = patternLevel === 0 && group < 4 ? group === 3 : Math.random() < switchChance;
        let lane = Phaser.Math.Between(0, laneX.length - 1);
        const jitter = Phaser.Math.FloatBetween(-timingJitter, timingJitter);

        // Schedule each opponent by the last moment a present can still hit it.
        for (let index = 0; index < groupSize; index++) {
          const opponent = this.chooseOpponent(lane);
          const timeToDeadline = (opponentSpawnGap - latestDropGap) / (opponent.speed - scoutSpeed);
          // The last pair from the preceding group joins the closing sequence.
          const remaining = opponentCount - spawns.length - 1;
          const dropDeadline = remaining < finaleCount
            ? finaleDeadline - remaining * withinGroupGap
            : deadline + jitter + index * withinGroupGap;
          const time = dropDeadline - timeToDeadline;
          spawns.push({ ...opponent, time });
          if (alternate) lane = 1 - lane;
        }
        deadline += (groupSize - 1) * withinGroupGap + betweenGroupGap;
      }
      return spawns.sort((a, b) => a.time - b.time);
    }

    spawnPlannedOpponents(previousClimb) {
      const elapsed = this.climb / scoutSpeed;
      while (this.plannedSpawns.length && this.plannedSpawns[0].time <= elapsed) {
        const opponent = this.plannedSpawns.shift();
        const spawnClimb = opponent.time * scoutSpeed - opponentSpawnGap;
        const timeBeforeSpawn = opponent.time - previousClimb / scoutSpeed;
        this.addOpponent(opponent, spawnClimb - timeBeforeSpawn * opponent.speed);
      }
    }

    moveRacers(seconds) {
      for (const opponent of this.opponents) {
        opponent.previousClimb = opponent.climb;
        opponent.climb += opponent.speed * seconds;
      }

      for (const present of this.presents) {
        const previous = present.climb;
        present.climb -= presentSpeed * seconds;
        let hit;
        let hitAt = Infinity;

        for (const opponent of this.opponents) {
          if (opponent.hit || present.lane !== opponent.lane) continue;
          const gap = previous - opponent.previousClimb;
          const closingSpeed = presentSpeed + opponent.speed;
          const collisionTime = Math.max(0, (gap - presentHitRadius) / closingSpeed);
          if (gap >= -presentHitRadius && collisionTime <= seconds && collisionTime < hitAt) {
            hit = opponent;
            hitAt = collisionTime;
          }
        }

        if (hit) {
          hit.hit = true;
          present.hit = true;
        }
      }

      this.presents = this.presents.filter((present) => {
        if (!present.hit && this.screenY(present.climb) < height + 20) return true;
        present.sprite.destroy();
        return false;
      });
      this.opponents = this.opponents.filter((opponent) => {
        if (!opponent.hit) return true;
        opponent.sprite.destroy();
        return false;
      });
    }

    raceWinner(seconds, previousClimb) {
      let firstOpponentWin = Infinity;
      for (const opponent of this.opponents) {
        const timeToLead = (previousClimb + losingLead - opponent.previousClimb) / (opponent.speed - scoutSpeed);
        const timeToBone = (finish - opponent.previousClimb) / opponent.speed;
        firstOpponentWin = Math.min(firstOpponentWin, timeToLead, timeToBone);
      }

      const scoutArrival = (finish - previousClimb) / scoutSpeed;
      if (this.climb >= finish && scoutArrival <= firstOpponentWin) return 'scout';
      if (firstOpponentWin <= seconds) return 'opponent';
      return null;
    }

    finishLevel(won) {
      this.state = won ? 'won' : 'between';
      this.resumeIn = 1.6;
      this.gesture = null;
      this.canAdvanceOnClick = false;
      victoryArt.hidden = !won;
      defeatArt.hidden = won;
      nextLevel.hidden = !won;
      overlay.toggleAttribute('data-won', won);
      outcome.textContent = won ? 'Scout got his bone!' : 'Woof!';
      overlay.hidden = false;
      if (won) nextLevel.focus({ preventScroll: true });
    }

    screenY(climb) {
      return scoutY + this.climb - climb;
    }

    scoutArtX() {
      const laneOffset = (this.scoutX - caneX) / (laneX[1] - caneX);
      return caneX + laneOffset * (this.scout.displayWidth / 2 + 8);
    }

    addRaceImage(key, displayWidth) {
      const sprite = this.add.image(0, 0, key).setDepth(1);
      return sprite.setScale(displayWidth / sprite.width);
    }

    draw() {
      const practice = this.level === 0;
      const muzzleY = scoutY + (scoutMuzzleY - this.scout.originY) * this.scout.displayHeight;
      const goalY = muzzleY + (this.climb - finish) / scoutSpeed * caneScrollSpeed;
      // Anchor the repeat to the hook and keep the seams on whole canvas pixels.
      const tileHeight = this.tileHeight;
      const seamY = practice ? Math.round(this.practiceScroll) - tileHeight :
        Math.round(goalY - hookAboveGoal + this.hook.displayHeight);
      this.hook.setY(seamY - this.hook.displayHeight).setVisible(!practice && seamY > 0);
      const firstTileY = seamY + Math.max(0, Math.floor(-seamY / tileHeight)) * tileHeight;
      this.shaft.forEach((tile, index) => {
        const y = firstTileY + index * tileHeight;
        tile.setY(y).setVisible(y < height);
      });

      const boneRadius = Math.hypot(this.bone.displayWidth, this.bone.displayHeight) / 2;
      this.bone.setPosition(caneX, goalY).setVisible(!practice && goalY > -boneRadius);
      this.scout.setPosition(this.scoutArtX(), scoutY).setFlipX(this.scoutX < caneX);

      for (const opponent of this.opponents) {
        opponent.sprite.setPosition(laneX[opponent.lane], this.screenY(opponent.climb));
        const depth = opponent.climb > this.climb ? 3 : 1;
        if (opponent.sprite.depth !== depth) opponent.sprite.setDepth(depth);
      }
      for (const present of this.presents) {
        present.sprite.setPosition(laneX[present.lane], this.screenY(present.climb));
      }
    }
  }

  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: stage,
    width,
    height,
    transparent: true,
    loader: { path: 'assets/scout-holiday-assets/', imageLoadType: 'HTMLImageElement' },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: false, mouse: false, touch: false },
    scene: ClimbScene
  });
}
