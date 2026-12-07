'use strict';

if (window.Phaser) {
  startGame();
} else {
  document.querySelector('#message').textContent = 'Game couldn’t load. Reload to retry.';
}

function startGame() {
  const width = 360;
  const height = 600;
  const caneX = width / 2;
  const scoutY = 218;
  const laneX = [caneX - 49, caneX + 49];
  const finish = 1060;
  const scoutSpeed = 76;
  const losingLead = 36;
  const presentSpeed = 320;
  const dropCooldown = 0.28;
  const snowflakes = [
    [36, 28], [92, 104], [291, 61], [324, 169], [61, 233], [275, 253],
    [29, 325], [111, 378], [311, 355], [68, 475], [259, 505], [330, 552]
  ];
  const stage = document.querySelector('#stage');
  const levelLabel = document.querySelector('#level');
  const progress = document.querySelector('#progress');
  const overlay = document.querySelector('#overlay');
  const start = document.querySelector('#start');
  const message = document.querySelector('#message');

  class ClimbScene extends Phaser.Scene {
    create() {
      this.art = this.add.graphics();
      this.resetLevel(1);
      this.state = 'ready';
      this.draw();

      start.disabled = false;
      start.addEventListener('click', () => {
        start.hidden = true;
        stage.focus({ preventScroll: true });
        this.beginLevel(1);
      });
      this.bindControls(this.game.canvas);
    }

    resetLevel(level) {
      this.level = level;
      this.climb = 0;
      this.lane = 0;
      this.scoutX = laneX[0];
      this.opponents = [];
      this.presents = [];
      this.spawnIn = 0.9;
      this.nextLane = 0;
      this.dropIn = 0;
      this.gesture = null;
      levelLabel.textContent = 'Level ' + level;
      progress.value = 0;
    }

    beginLevel(level) {
      this.resetLevel(level);
      this.state = 'playing';
      overlay.hidden = true;
      message.textContent = '';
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

      stage.addEventListener('keydown', (event) => {
        if (this.state !== 'playing' || !['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) return;
        event.preventDefault();
        if (event.key === ' ') {
          if (!event.repeat) this.dropPresent();
        } else {
          this.lane = event.key === 'ArrowLeft' ? 0 : 1;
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
        this.lane = dx < 0 ? 0 : 1;
      }
    }

    dropPresent() {
      if (this.state !== 'playing' || this.dropIn > 0) return;
      this.presents.push({ lane: this.lane, climb: this.climb - 26 });
      this.dropIn = dropCooldown;
    }

    update(_time, delta) {
      const seconds = Math.min(delta, 50) / 1000;

      if (this.state === 'between') {
        this.resumeIn -= seconds;
        if (this.resumeIn <= 0) this.beginLevel(this.nextLevel);
      }
      if (this.state !== 'playing') return;

      const previousClimb = this.climb;
      this.climb += scoutSpeed * seconds;
      this.scoutX += (laneX[this.lane] - this.scoutX) * Math.min(1, seconds * 16);
      this.dropIn -= seconds;
      this.spawnIn -= seconds;
      if (this.spawnIn <= 0) this.spawnOpponent();

      const outcome = this.moveRacers(seconds, previousClimb);
      progress.value = Math.min(100, this.climb / finish * 100);
      this.draw();
      if (outcome) this.finishLevel(outcome === 'scout');
    }

    spawnOpponent() {
      // Make each level harder while keeping spawn rates and speeds within playable bounds.
      const difficulty = 6 * (this.level - 1) / (this.level + 3);
      const speed = (this.nextLane === 0 ? 122 : 132) + difficulty * 5;
      this.opponents.push({ lane: this.nextLane, climb: this.climb - 295, speed });
      this.nextLane = 1 - this.nextLane;
      this.spawnIn += 3.6 - difficulty * 0.36;
    }

    moveRacers(seconds, previousClimb) {
      let firstOpponentWin = Infinity;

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
          const collisionTime = Math.max(0, (gap - 16) / closingSpeed);
          if (gap >= -16 && collisionTime <= seconds && collisionTime < hitAt) {
            hit = opponent;
            hitAt = collisionTime;
          }
        }

        if (hit) {
          hit.hit = true;
          present.hit = true;
        }
      }

      this.presents = this.presents.filter((present) => !present.hit && this.screenY(present.climb) < height + 20);
      this.opponents = this.opponents.filter((opponent) => !opponent.hit);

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
      this.state = 'between';
      this.nextLevel = won ? this.level + 1 : 1;
      this.resumeIn = 1.6;
      this.gesture = null;
      overlay.hidden = false;
      message.textContent = won ? 'Bone grabbed! Level ' + this.nextLevel : 'Passed! Back to level 1.';
    }

    screenY(climb) {
      return scoutY + this.climb - climb;
    }

    draw() {
      const art = this.art;
      art.clear();

      art.fillStyle(0xffffff, 0.85);
      for (const [x, y] of snowflakes) {
        art.fillCircle(x, (y + this.climb * 0.6) % height, 3);
      }

      const goalY = this.screenY(finish);
      this.drawCane(goalY + 75);

      if (goalY > -20) this.drawBone(caneX, goalY);

      for (const opponent of this.opponents) {
        const y = this.screenY(opponent.climb);
        this.drawClimber(laneX[opponent.lane], y, 0x28715a, 0x193b33);
      }

      for (const present of this.presents) {
        const x = laneX[present.lane];
        const y = this.screenY(present.climb);
        art.fillStyle(0x784729).fillRoundedRect(x - 10, y - 8, 20, 16, 3);
        art.fillStyle(0xffd46b).fillRect(x - 2, y - 8, 4, 16).fillRect(x - 10, y - 2, 20, 4);
      }

      this.drawClimber(this.scoutX, scoutY, 0xf5af49, 0x663c28);
    }

    drawCane(top) {
      const art = this.art;
      const left = caneX - 18;
      const right = caneX + 18;
      const shaftTop = Math.max(-44, top);
      art.fillStyle(0xa81e35).fillRect(left - 2, shaftTop, 40, height - shaftTop);
      art.fillStyle(0xfff8e8).fillRect(left, shaftTop, 36, height - shaftTop);
      const stripeTop = top + Math.max(0, Math.floor((shaftTop - top) / 54)) * 54;
      art.fillStyle(0xd82f48);
      for (let y = stripeTop; y < height; y += 54) {
        art.fillPoints([
          { x: left, y: y + 22 }, { x: right, y },
          { x: right, y: y + 24 }, { x: left, y: y + 46 }
        ], true);
      }

      if (top >= -76) {
        const hookX = caneX - 37;
        art.lineStyle(40, 0xa81e35).beginPath().arc(hookX, top, 37, Math.PI, Math.PI * 2).strokePath();
        art.lineStyle(36, 0xfff8e8).beginPath().arc(hookX, top, 37, Math.PI, Math.PI * 2).strokePath();
        art.lineStyle(36, 0xd82f48);
        for (const angle of [1.12, 1.5, 1.88]) {
          art.beginPath().arc(hookX, top, 37, Math.PI * angle, Math.PI * (angle + 0.15)).strokePath();
        }
      }
    }

    drawBone(x, y) {
      const art = this.art;
      art.fillStyle(0xb98b53).fillRoundedRect(x - 39, y - 9, 78, 18, 8);
      for (const end of [x - 39, x + 39]) {
        art.fillCircle(end, y - 7, 11).fillCircle(end, y + 7, 11);
      }
      art.fillStyle(0xfff9e9).fillRoundedRect(x - 39, y - 7, 78, 14, 7);
      for (const end of [x - 39, x + 39]) {
        art.fillCircle(end, y - 7, 9).fillCircle(end, y + 7, 9);
      }
    }

    drawClimber(x, y, body, outline) {
      const art = this.art;
      art.fillStyle(outline).fillCircle(x, y, 18);
      art.fillStyle(body).fillCircle(x, y, 15);
      art.fillStyle(outline).fillCircle(x - 5, y - 3, 2).fillCircle(x + 5, y - 3, 2);
    }
  }

  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: stage,
    width,
    height,
    backgroundColor: '#e9f2ec',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: false, mouse: false, touch: false },
    scene: ClimbScene
  });
}
