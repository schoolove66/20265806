/**
 * 콩팥 수호대: 혈뇨와 단백뇨 처치하기
 * 게임 로직 및 엔진
 */

// 오디오 합성 클래스 (Web Audio API)
class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playShoot() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  playHit() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playPowerup() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.2);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playVictory() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.12);
      gain.gain.setValueAtTime(0.15, now + index * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.12 + 0.2);
      osc.start(now + index * 0.12);
      osc.stop(now + index * 0.12 + 0.2);
    });
  }

  playDefeat() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [392.00, 349.23, 311.13, 220.00]; // G4, F4, Eb4, A3
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + index * 0.15);
      gain.gain.setValueAtTime(0.15, now + index * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.01, now + index * 0.15 + 0.3);
      osc.start(now + index * 0.15);
      osc.stop(now + index * 0.15 + 0.3);
    });
  }
}

const sfx = new SoundEffects();

// 게임 오브젝트: 플레이어(총)
class Player {
  constructor(x, y, type = 'laser', color = '#00ffcc') {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.height = 60;
    this.speed = 6;
    this.type = type;
    this.color = color;
    this.targetX = x;
    this.targetY = y;
  }

  update(keys, moveVector, canvasWidth, canvasHeight) {
    let dx = 0;
    let dy = 0;

    // 키보드 입력 처리
    if (keys['ArrowLeft'] || keys['KeyA']) dx = -1;
    if (keys['ArrowRight'] || keys['KeyD']) dx = 1;
    if (keys['ArrowUp'] || keys['KeyW']) dy = -1;
    if (keys['ArrowDown'] || keys['KeyS']) dy = 1;

    // 모바일 조이스틱 입력 합산
    if (moveVector.x !== 0 || moveVector.y !== 0) {
      dx = moveVector.x;
      dy = moveVector.y;
    }

    // 정규화 (대각선 속도 방지)
    if (dx !== 0 && dy !== 0) {
      const length = Math.sqrt(dx * dx + dy * dy);
      dx /= length;
      dy /= length;
    }

    this.x += dx * this.speed;
    this.y += dy * this.speed;

    // 화면 경계 제한 (밑쪽 40% 영역 내에서 자유롭게 탐색 가능)
    const minY = canvasHeight * 0.5;
    const maxY = canvasHeight - this.height - 20;
    const minX = 20;
    const maxX = canvasWidth - this.width - 20;

    if (this.x < minX) this.x = minX;
    if (this.x > maxX) this.x = maxX;
    if (this.y < minY) this.y = minY;
    if (this.y > maxY) this.y = maxY;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

    // 총의 색상 및 그림자 광원 효과 설정
    ctx.shadowBlur = 15;
    ctx.shadowColor = this.color;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(20, 10, 30, 0.8)';

    if (this.type === 'laser') {
      // 미래형 플라즈마 레이저 건
      ctx.beginPath();
      ctx.moveTo(-15, 20);
      ctx.lineTo(-20, 5);
      ctx.lineTo(-10, -15);
      ctx.lineTo(10, -15);
      ctx.lineTo(20, 5);
      ctx.lineTo(15, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 배럴
      ctx.fillStyle = this.color;
      ctx.fillRect(-4, -28, 8, 15);
      ctx.strokeRect(-4, -28, 8, 15);

      // 에너지 코어
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'syringe') {
      // 백신 주사기 형태의 총
      ctx.beginPath();
      ctx.rect(-10, -15, 20, 35); // 실린더
      ctx.fill();
      ctx.stroke();

      // 밀대 손잡이
      ctx.beginPath();
      ctx.moveTo(-12, 20);
      ctx.lineTo(12, 20);
      ctx.moveTo(0, 20);
      ctx.lineTo(0, 30);
      ctx.moveTo(-8, 30);
      ctx.lineTo(8, 30);
      ctx.stroke();

      // 바늘 (배럴)
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(0, -32);
      ctx.stroke();

      // 실린더 내부 액체 (커스텀 컬러 채우기)
      ctx.fillStyle = this.color;
      ctx.fillRect(-8, -5, 16, 22);
    } else if (this.type === 'shield') {
      // 콩팥 수호기 (콩팥 쉴드 모양 융합 건)
      ctx.beginPath();
      // 콩팥 모양의 외곽선
      ctx.moveTo(0, -25);
      ctx.bezierCurveTo(20, -25, 25, 5, 10, 20);
      ctx.bezierCurveTo(0, 28, -5, 10, -10, 20);
      ctx.bezierCurveTo(-25, 5, -20, -25, 0, -25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 코어 구체
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, -5, 10, 0, Math.PI * 2);
      ctx.fill();

      // 양쪽 날개 가속기
      ctx.strokeStyle = this.color;
      ctx.beginPath();
      ctx.arc(-15, 0, 6, 0, Math.PI * 2);
      ctx.arc(15, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

// 게임 오브젝트: 투사체 (총알)
class Projectile {
  constructor(x, y, type, color) {
    this.x = x;
    this.y = y;
    this.speed = 10;
    this.radius = type === 'shield' ? 8 : 4;
    this.type = type;
    this.color = color;
    this.active = true;
  }

  update() {
    this.y -= this.speed;
    if (this.y < -50) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;

    if (this.type === 'laser') {
      // 얇고 긴 광선 빔
      ctx.fillRect(this.x - 2, this.y - 12, 4, 24);
    } else if (this.type === 'syringe') {
      // 물방울/백신 정화구
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - 8);
      ctx.bezierCurveTo(this.x + 6, this.y, this.x + 6, this.y + 6, this.x, this.y + 8);
      ctx.bezierCurveTo(this.x - 6, this.y + 6, this.x - 6, this.y, this.x, this.y - 8);
      ctx.closePath();
      ctx.fill();
    } else {
      // 쉴드건의 에너지 구체
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      // 아웃라인
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }
}

// 게임 오브젝트: 적 (혈뇨, 단백뇨)
class Enemy {
  constructor(canvasWidth, type) {
    this.type = type; // 'blood' (혈뇨) 또는 'protein' (단백뇨)
    this.radius = type === 'blood' ? 22 : 26;
    this.x = Math.random() * (canvasWidth - this.radius * 2) + this.radius;
    this.y = -50;
    this.active = true;
    
    // 점수 및 스피드 난이도 가중치 부여
    if (this.type === 'blood') {
      this.speed = 1.5 + Math.random() * 1.5;
      this.amplitude = 1.5 + Math.random() * 2; // 지그재그 진폭
      this.frequency = 0.02 + Math.random() * 0.03; // 진동수
      this.angle = Math.random() * Math.PI * 2;
    } else {
      // 단백뇨는 더 무겁고 끈적하게 직하강 하거나 느리게 강하
      this.speed = 1.0 + Math.random() * 1.2;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = 0.01 + Math.random() * 0.02;
    }
  }

  update() {
    this.y += this.speed;

    if (this.type === 'blood') {
      // 혈뇨는 적혈구처럼 부들부들 지그재그 흔들리며 하강
      this.angle += this.frequency;
      this.x += Math.sin(this.angle) * this.amplitude;
    } else {
      // 단백뇨는 자전하며 천천히 수직 하강
      this.rotation += this.rotSpeed;
    }

    // 화면 하단을 넘어가면 소멸
    if (this.y > window.innerHeight + 50) {
      this.active = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.type === 'blood') {
      // 혈뇨: 찌그러진 오목한 적혈구 형태 (네온 레드 글로우)
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff2a5f';
      ctx.fillStyle = 'rgba(255, 30, 80, 0.85)';
      ctx.strokeStyle = '#ff8fa9';
      ctx.lineWidth = 2.5;

      // 비정형 원(찌그러진 적혈구 느낌) 그리기
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        // 적혈구 오목함을 주기 위한 라디우스 변형
        const radiusNoise = (i % 2 === 0) ? this.radius : this.radius * 0.85;
        const xOffset = Math.cos(angle) * radiusNoise;
        const yOffset = Math.sin(angle) * radiusNoise;
        if (i === 0) ctx.moveTo(xOffset, yOffset);
        else ctx.lineTo(xOffset, yOffset);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 적혈구 내부 오목한 핵 부분(실제 핵은 없으나 시각적 표현)
      ctx.fillStyle = 'rgba(120, 10, 30, 0.9)';
      ctx.beginPath();
      ctx.ellipse(0, 0, this.radius * 0.4, this.radius * 0.3, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 단백뇨: 하얗고 몽글몽글한 거품 분자
      ctx.rotate(this.rotation);
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#fefefe';
      ctx.fillStyle = 'rgba(245, 245, 235, 0.9)';
      ctx.strokeStyle = '#d4d4c5';
      ctx.lineWidth = 2;

      // 메인 구체 그리기
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 주변으로 달라붙은 작은 거품들
      const offsets = [
        { x: -14, y: -6, r: 8 },
        { x: 12, y: 10, r: 10 },
        { x: -2, y: 14, r: 7 },
        { x: 10, y: -12, r: 6 }
      ];

      offsets.forEach(bubble => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    ctx.restore();
  }
}

// 게임 오브젝트: 파티클 (타격/정화 시 퍼지는 시각효과)
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.radius = Math.random() * 4 + 2;
    this.speedX = (Math.random() - 0.5) * 6;
    this.speedY = (Math.random() - 0.5) * 6;
    this.color = color;
    this.alpha = 1;
    this.decay = Math.random() * 0.02 + 0.015;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// 배경에서 부드럽게 흐르는 콩팥 사구체 입자
class BackgroundParticle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.radius = Math.random() * 30 + 10;
    this.speedY = 0.2 + Math.random() * 0.5;
    this.alpha = 0.05 + Math.random() * 0.08;
    this.color = Math.random() > 0.5 ? '#ff3b6f' : '#d946ef';
  }

  update() {
    this.y += this.speedY;
    if (this.y > this.height + 40) {
      this.y = -40;
      this.x = Math.random() * this.width;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// 메인 게임 클래스
class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    // UI 스크린 및 오버레이
    this.screenLobby = document.getElementById('screen-lobby');
    this.screenCustomizer = document.getElementById('screen-customizer');
    this.screenGame = document.getElementById('screen-game');
    this.overlayPause = document.getElementById('overlay-pause');
    this.overlayResult = document.getElementById('overlay-result');

    // UI 요소
    this.hudScore = document.getElementById('hud-score');
    this.hudAmmo = document.getElementById('hud-ammo');
    this.hudAmmoBar = document.getElementById('hud-ammo-bar');
    this.resultTitle = document.getElementById('result-title');
    this.resultScore = document.getElementById('result-score');
    this.resultStatusBadge = document.getElementById('result-status-badge');
    this.resultCard = document.querySelector('.result-card');

    // 커스텀 프리뷰 캔버스
    this.previewCanvas = document.getElementById('customizer-preview');
    this.previewCtx = this.previewCanvas.getContext('2d');

    // 가상 패드
    this.joystickStick = document.getElementById('joystick-stick');
    this.joystickBase = document.getElementById('joystick-base');

    // 게임 상태 변수
    this.gameState = 'LOBBY';
    this.score = 0;
    this.ammo = 30;
    this.maxAmmo = 30;
    
    // 무기 커스터마이즈 기본값
    this.avatarSettings = {
      type: 'laser',
      color: '#00ffcc'
    };

    // 엔티티 관리 리스트
    this.player = null;
    this.projectiles = [];
    this.enemies = [];
    this.particles = [];
    this.bgParticles = [];

    // 입력 상태
    this.keys = {};
    this.moveVector = { x: 0, y: 0 };
    
    // 모바일 조이스틱 트래킹 변수
    this.joystickActive = false;
    this.joystickStartPos = { x: 0, y: 0 };
    this.joystickCurrentPos = { x: 0, y: 0 };

    // 타이머 및 스폰 관리
    this.lastEnemySpawnTime = 0;
    this.enemySpawnInterval = 1200; // ms 단위 적 스폰 주기
    this.minSpawnInterval = 500;
    this.lastTime = 0;

    // 이벤트 리스너 세팅
    this.setupEventListeners();
    
    // 화면 크기 조정
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    // 배경용 사구체 입자 초기생성
    for (let i = 0; i < 15; i++) {
      this.bgParticles.push(new BackgroundParticle(this.canvas.width, this.canvas.height));
    }
  }

  // 화면 크기에 맞게 게임 캔버스 해상도 조절
  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    // 배경 파티클 재생성 유도 방지하기 위해 경계만 갱신
    this.bgParticles.forEach(bp => {
      bp.width = this.canvas.width;
      bp.height = this.canvas.height;
    });

    if (this.player) {
      // 해상도 조절 시 플레이어 위치 하단 재조정
      this.player.y = this.canvas.height - 120;
    }
  }

  // 아바타 셋업 프리뷰 캔버스에 렌더링
  drawPreview() {
    const ctx = this.previewCtx;
    ctx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
    
    const previewPlayer = new Player(
      this.previewCanvas.width / 2 - 30,
      this.previewCanvas.height / 2 - 25,
      this.avatarSettings.type,
      this.avatarSettings.color
    );
    
    // 아바타가 화면 중심에 정렬되도록 조정하여 그리기
    previewPlayer.draw(ctx);
  }

  // 모든 이벤트 리스너 바인딩
  setupEventListeners() {
    // 1. 화면 전환용 버튼 이벤트들
    document.getElementById('btn-start-game').addEventListener('click', () => this.startGame());
    
    document.getElementById('btn-open-customizer').addEventListener('click', () => {
      this.changeState('CUSTOMIZING');
      this.drawPreview();
    });

    document.getElementById('btn-open-customizer-paused').addEventListener('click', () => {
      this.overlayPause.classList.remove('active');
      this.changeState('CUSTOMIZING');
      this.drawPreview();
    });

    document.getElementById('btn-save-customizer').addEventListener('click', () => {
      // 로비로 돌아갈지 인게임 일시정지로 갈지는 이전 상황에 매치
      if (this.player) {
        // 이미 플레이 중인 경우 플레이어로 세팅값 업데이트 및 일시정지 오버레이 활성화
        this.player.type = this.avatarSettings.type;
        this.player.color = this.avatarSettings.color;
        this.changeState('PLAYING');
        // 일시정지 오버레이 활성화 (유저가 Resume 버튼으로 재개)
        this.overlayPause.classList.add('active');
        // 이 상태는 PAUSED처럼 처리되므로 gameState를 PAUSED로 설정
        this.gameState = 'PAUSED';
      } else {
        this.changeState('LOBBY');
      }
    });

    // 일시정지 제어
    document.getElementById('btn-pause').addEventListener('click', () => this.pauseGame());
    document.getElementById('btn-resume').addEventListener('click', () => this.resumeGame());
    document.getElementById('btn-go-lobby').addEventListener('click', () => {
      this.overlayPause.classList.remove('active');
      this.changeState('LOBBY');
      this.player = null;
    });

    // 재도전/결과 화면 이벤트
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.overlayResult.classList.remove('active');
      this.startGame();
    });
    
    document.getElementById('btn-result-lobby').addEventListener('click', () => {
      this.overlayResult.classList.remove('active');
      this.changeState('LOBBY');
      this.player = null;
    });

    // 2. 아바타 커스텀 컨트롤 바인딩
    const typeItems = document.querySelectorAll('#weapon-type-selector .selector-item');
    typeItems.forEach(item => {
      item.addEventListener('click', (e) => {
        typeItems.forEach(t => t.classList.remove('active'));
        const btn = e.currentTarget;
        btn.classList.add('active');
        this.avatarSettings.type = btn.dataset.type;
        this.drawPreview();
      });
    });

    const colorItems = document.querySelectorAll('#weapon-color-selector .color-item');
    colorItems.forEach(item => {
      item.addEventListener('click', (e) => {
        colorItems.forEach(c => c.classList.remove('active'));
        const btn = e.currentTarget;
        btn.classList.add('active');
        this.avatarSettings.color = btn.dataset.color;
        this.drawPreview();
      });
    });

    // 3. 키보드 컨트롤 바인딩
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      
      // 스페이스 사격
      if (e.code === 'Space' && this.gameState === 'PLAYING') {
        e.preventDefault(); // 스페이스 브라우저 스크롤 바운싱 방지
        this.shoot();
      }

      // ESC / P 일시정지 토글
      if ((e.code === 'Escape' || e.code === 'KeyP') && this.gameState === 'PLAYING') {
        this.pauseGame();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // 4. PC 마우스 클릭 사격 바인딩
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.gameState === 'PLAYING') {
        this.shoot();
      }
    });

    // 5. 모바일 터치 패드 바인딩 (조이스틱 제어)
    const joystickZone = document.getElementById('touch-joystick-zone');
    
    joystickZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.joystickActive = true;
      const touch = e.touches[0];
      const rect = this.joystickBase.getBoundingClientRect();
      
      // 조이스틱 베이스의 중심 좌표 계산
      this.joystickStartPos = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
      this.updateJoystick(touch);
    }, { passive: false });

    joystickZone.addEventListener('touchmove', (e) => {
      if (!this.joystickActive) return;
      e.preventDefault();
      const touch = e.touches[0];
      this.updateJoystick(touch);
    }, { passive: false });

    window.addEventListener('touchend', () => {
      if (this.joystickActive) {
        this.joystickActive = false;
        this.moveVector = { x: 0, y: 0 };
        this.joystickStick.style.transform = 'translate(0px, 0px)';
      }
    });

    // 모바일 사격 버튼
    const btnMobileShoot = document.getElementById('btn-mobile-shoot');
    btnMobileShoot.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.gameState === 'PLAYING') {
        this.shoot();
      }
    });
  }

  // 조이스틱 이동 입력 계산
  updateJoystick(touch) {
    const deltaX = touch.clientX - this.joystickStartPos.x;
    const deltaY = touch.clientY - this.joystickStartPos.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const maxLimit = 40; // 스틱이 벗어날 수 있는 최대 반경

    if (distance === 0) {
      this.moveVector = { x: 0, y: 0 };
      this.joystickStick.style.transform = 'translate(0px, 0px)';
      return;
    }

    // 방향각
    const angleX = deltaX / distance;
    const angleY = deltaY / distance;

    const currentDist = Math.min(distance, maxLimit);
    const targetX = angleX * currentDist;
    const targetY = angleY * currentDist;

    // 조이스틱 스틱 물리 시각 변위
    this.joystickStick.style.transform = `translate(${targetX}px, ${targetY}px)`;

    // 이동 강도 (-1 ~ 1 배율)
    this.moveVector = {
      x: angleX * (currentDist / maxLimit),
      y: angleY * (currentDist / maxLimit)
    };
  }

  // 무기 사격
  shoot() {
    if (this.ammo <= 0) return;

    // 총알 1발 감소
    this.ammo--;
    this.updateHUD();

    // 플레이어 머리에서 투사체 소환
    const bulletX = this.player.x + this.player.width / 2;
    const bulletY = this.player.y;
    this.projectiles.push(new Projectile(bulletX, bulletY, this.player.type, this.player.color));

    // 오디오 출력
    sfx.playShoot();

    // 총알 발사 후 남은 탄수가 0이 되었을 시 즉각적 오버 플래그 대기
    if (this.ammo <= 0) {
      // 0발이 되어도 화면상의 잔여 투사체가 충돌할 유예 시간을 주기 위해 0.8초 딜레이 후 게임오버 체크
      setTimeout(() => {
        if (this.ammo <= 0 && this.gameState === 'PLAYING') {
          this.endGame(false);
        }
      }, 800);
    }
  }

  // 점수, 탄약 게이지 HUD 업데이트
  updateHUD() {
    this.hudScore.textContent = this.score;
    this.hudAmmo.textContent = this.ammo;
    
    const percentage = (this.ammo / this.maxAmmo) * 100;
    this.hudAmmoBar.style.width = `${Math.max(0, percentage)}%`;

    // 5발 이하 긴급 경보 (네온 오렌지 컬러로 경고)
    if (this.ammo <= 5) {
      this.hudAmmoBar.style.background = 'linear-gradient(90deg, #ff3b6f, #ef4444)';
      this.hudAmmoBar.style.boxShadow = '0 0 10px #ff3b6f';
    } else {
      this.hudAmmoBar.style.background = 'linear-gradient(90deg, var(--color-secondary), var(--color-cyan))';
      this.hudAmmoBar.style.boxShadow = '0 0 10px var(--color-secondary)';
    }
  }

  // 상태 전환 라우팅 함수
  changeState(newState) {
    this.gameState = newState;

    // 스크린 활성화 제어
    this.screenLobby.classList.remove('active');
    this.screenCustomizer.classList.remove('active');
    this.screenGame.classList.remove('active');

    if (newState === 'LOBBY') {
      this.screenLobby.classList.add('active');
    } else if (newState === 'CUSTOMIZING') {
      this.screenCustomizer.classList.add('active');
    } else if (newState === 'PLAYING') {
      this.screenGame.classList.add('active');
    }
  }

  // 게임 시작 시 초기화
  startGame() {
    sfx.init();
    
    this.score = 0;
    this.ammo = 30;
    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.enemySpawnInterval = 1200;
    // 게임 시작 시 스폰 타이머를 현재 시간으로 설정해 즉각 스폰 방지
    this.lastEnemySpawnTime = performance.now();

    // 플레이어를 하단 중앙에 배치
    this.player = new Player(
      this.canvas.width / 2 - 30,
      this.canvas.height - 120,
      this.avatarSettings.type,
      this.avatarSettings.color
    );

    this.updateHUD();
    this.changeState('PLAYING');
    
    // 루프 실행 구동
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.gameLoop(time));
  }

  // 일시정지
  pauseGame() {
    if (this.gameState !== 'PLAYING') return;
    this.gameState = 'PAUSED';
    this.overlayPause.classList.add('active');
  }

  // 일시정지 해제
  resumeGame() {
    if (this.gameState !== 'PAUSED') return;
    this.overlayPause.classList.remove('active');
    this.gameState = 'PLAYING';
    
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.gameLoop(time));
  }

  // 게임 승리/패배 종료
  endGame(isVictory) {
    this.gameState = isVictory ? 'VICTORY' : 'GAMEOVER';
    
    // 결과 화면 스타일 세팅
    this.resultCard.classList.remove('success', 'fail');
    if (isVictory) {
      this.resultCard.classList.add('success');
      this.resultStatusBadge.textContent = 'SUCCESS';
      this.resultTitle.textContent = '콩팥 정화 완료!';
      document.getElementById('health-message').textContent = 
        '🎉 축하합니다! 콩팥이 깨끗해졌어요! 콩팥은 우리 몸의 피를 걸러서 노폐물을 소변으로 보내주는 아주 소중한 배설기관입니다. 콩팥을 튼튼하게 지키기 위해 물을 자주 마시고, 음식을 짜게 먹지 않는 건강한 습관을 실천해봐요!';
      sfx.playVictory();
    } else {
      this.resultCard.classList.add('fail');
      this.resultStatusBadge.textContent = 'GAME OVER';
      this.resultTitle.textContent = '콩팥 해독 실패!';
      document.getElementById('health-message').textContent = 
        '⚠️ 총알이 다 떨어졌어요! 혈뇨와 단백뇨가 콩팥에 가득 차면 건강이 위험해집니다. 평소에 콩팥 건강(배설기관)을 지키려면 소변 상태를 유심히 살피고 정기적인 건강검진을 받는 것이 필요하답니다. 다시 도전하여 깨끗하게 정화해보세요!';
      sfx.playDefeat();
    }

    this.resultScore.textContent = `${this.score}점`;
    this.overlayResult.classList.add('active');
  }

  // 게임 루프
  gameLoop(currentTime) {
    if (this.gameState !== 'PLAYING') return;

    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // 업데이트 및 렌더링
    this.update(deltaTime, currentTime);
    this.draw();

    requestAnimationFrame((time) => this.gameLoop(time));
  }

  // 로직 업데이트
  update(deltaTime, currentTime) {
    // 1. 배경 입자 갱신
    this.bgParticles.forEach(bp => bp.update());

    // 2. 플레이어 움직임
    this.player.update(this.keys, this.moveVector, this.canvas.width, this.canvas.height);

    // 3. 탄환 업데이트
    this.projectiles.forEach(p => p.update());
    this.projectiles = this.projectiles.filter(p => p.active);

    // 4. 적 생성 (스폰 주기 계산)
    if (currentTime - this.lastEnemySpawnTime > this.enemySpawnInterval) {
      const enemyType = Math.random() > 0.6 ? 'protein' : 'blood'; // 혈뇨 60%, 단백뇨 40% 스폰율
      this.enemies.push(new Enemy(this.canvas.width, enemyType));
      this.lastEnemySpawnTime = currentTime;

      // 난이도 점진적 상향: 점수에 맞춰 스폰 주기 단축
      this.enemySpawnInterval = Math.max(
        this.minSpawnInterval,
        1200 - this.score * 12
      );
    }

    // 5. 적 업데이트
    this.enemies.forEach(e => e.update());
    this.enemies = this.enemies.filter(e => e.active);

    // 6. 파티클 업데이트
    this.particles.forEach(p => p.update());
    this.particles = this.particles.filter(p => p.alpha > 0);

    // 7. 충돌 감지 (탄환 vs 적)
    this.checkCollisions();
  }

  // 충돌 감지
  checkCollisions() {
    for (let pIndex = this.projectiles.length - 1; pIndex >= 0; pIndex--) {
      const p = this.projectiles[pIndex];

      for (let eIndex = this.enemies.length - 1; eIndex >= 0; eIndex--) {
        const e = this.enemies[eIndex];

        // 원형 충돌 계산
        const dist = Math.hypot(p.x - e.x, p.y - e.y);
        const minDist = p.radius + e.radius;

        if (dist < minDist) {
          // 충돌 성사!
          p.active = false;
          e.active = false;

          // 처격음
          sfx.playHit();

          // 득점 처리
          this.score += 1;

          // 보너스 총알 충전! (단백뇨는 덩치가 커서 정화 시 +2발 보충, 혈뇨는 +1발 보충)
          const ammoGain = e.type === 'protein' ? 2 : 1;
          this.ammo = Math.min(this.maxAmmo, this.ammo + ammoGain);
          
          if (ammoGain > 1) {
            sfx.playPowerup();
          }

          this.updateHUD();

          // 피격 파티클 생성
          const color = e.type === 'blood' ? '#ff3b6f' : '#ffffff';
          for (let i = 0; i < 12; i++) {
            this.particles.push(new Particle(e.x, e.y, color));
          }

          // 승리 조건 체크
          if (this.score >= 50) {
            this.endGame(true);
          }

          break; // 현재 탄환 제거되었으므로 다른 적 충돌 연산 건너뜀
        }
      }
    }
  }

  // 전체 화면 그리기
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. 콩팥 배경 그라데이션
    const grad = ctx.createRadialGradient(
      this.canvas.width / 2, this.canvas.height / 2, 50,
      this.canvas.width / 2, this.canvas.height / 2, this.canvas.height
    );
    grad.addColorStop(0, '#1c0714');
    grad.addColorStop(0.6, '#09030b');
    grad.addColorStop(1, '#020104');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // 2. 사구체 배경 입자 드로잉
    this.bgParticles.forEach(bp => bp.draw(ctx));

    // 3. 파티클 이펙트 드로잉
    this.particles.forEach(p => p.draw(ctx));

    // 4. 탄환 드로잉
    this.projectiles.forEach(p => p.draw(ctx));

    // 5. 적 드로잉
    this.enemies.forEach(e => e.draw(ctx));

    // 6. 플레이어 드로잉
    if (this.player) {
      this.player.draw(ctx);
    }
  }
}

// 게임 기동
window.addEventListener('DOMContentLoaded', () => {
  new GameEngine();
});
