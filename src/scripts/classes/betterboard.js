import {
  playButtonClickSound,
  playSnakeEatingSound,
  playGameOverSound,
  playMoveSound,
} from "../sound";
import { direction, directionEnum } from "../utils";
import { Snake } from "./snake";
import { difficulties } from "../difficulty";
import { themes } from "../themes";
import { i18n } from "../i18n";

export class BetterBoard {
  constructor(rows, cols, food) {
    this.food = food;
    
    // Imported from other files - 先赋值
    this.themes = themes;
    this.difficulties = difficulties;
    this.i18n = i18n;
    
    // 加载配置
    this.loadConfig();
    
    // 使用加载的配置或默认值
    this.rows = this.config.boardHeight || rows;
    this.cols = this.config.boardWidth || cols;

    this.snake = new Snake(this.rows, this.cols);
    this.snake.setBorderMode(this.config.borderMode);
    
    this.fps = this.difficulties[this.config.difficulty] || 10;
    this.currDir = "RIGHT";
    this.boxes = [];
    this.score = 0;
    this.playing = true;
    this.soundOn = this.config.soundOn;
    this.paused = false;
    
    this.selectElements();
    this.input();
    this.init();
  }

  // 加载配置
  loadConfig() {
    const savedConfig = localStorage.getItem("snakeGameConfig");
    if (savedConfig) {
      this.config = JSON.parse(savedConfig);
    } else {
      // 默认配置
      this.config = {
        language: "zh",
        theme: "Dracula",
        difficulty: "Medium",
        borderMode: "die",
        boardWidth: 30,
        boardHeight: 30,
        soundOn: true
      };
    }
  }

  // 保存配置
  saveConfig() {
    localStorage.setItem("snakeGameConfig", JSON.stringify(this.config));
  }

  // 更新语言
  updateLanguage() {
    const lang = this.config.language;
    const texts = this.i18n[lang];
    
    // 更新所有带data-i18n属性的元素
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (texts[key]) {
        // 处理包含按钮的元素
        if (el.querySelector(".Btn")) {
          const btn = el.querySelector(".Btn");
          el.innerHTML = texts[key].replace("↑", btn.outerHTML)
                                    .replace("↓", btn.outerHTML)
                                    .replace("→", btn.outerHTML)
                                    .replace("←", btn.outerHTML);
        } else {
          el.innerText = texts[key];
        }
      }
    });

    // 更新页面标题
    document.title = texts.title;
    
    // 更新HTML lang属性
    document.documentElement.lang = lang === "zh" ? "zh" : "en";

    // 更新主题下拉框选项
    this.updateThemeOptions();
    
    // 更新难度下拉框选项
    this.updateDifficultyOptions();
    
    // 更新边界模式下拉框选项
    this.updateBorderModeOptions();
  }

  // 更新主题下拉框选项
  updateThemeOptions() {
    const lang = this.config.language;
    const texts = this.i18n[lang];
    const themeMap = {
      "Dracula": "dracula",
      "Pink": "pink",
      "Classic": "classic",
      "Beach": "beach",
      "Black & White": "blackWhite",
      "Royal": "royal",
      "Halloween": "halloween",
      "Plain": "plain",
      "City": "city",
      "Cyperpunk": "cyberpunk",
      "Cookies 'n' Cream": "cookiesCream"
    };

    // 重新填充主题下拉框
    this.themeselect.innerHTML = "";
    Object.keys(this.themes).forEach((theme) => {
      const opt = document.createElement("option");
      opt.value = theme;
      opt.innerHTML = texts[themeMap[theme]] || theme;
      this.themeselect.appendChild(opt);
    });
    
    // 设置选中的主题
    this.themeselect.value = this.config.theme;
  }

  // 更新难度下拉框选项
  updateDifficultyOptions() {
    const lang = this.config.language;
    const texts = this.i18n[lang];
    const difficultyMap = {
      "Easy": "easy",
      "Medium": "medium",
      "Hard": "hard"
    };

    // 重新填充难度下拉框
    this.difficultySelect.innerHTML = "";
    Object.keys(this.difficulties).forEach((difficulty) => {
      const opt = document.createElement("option");
      opt.value = difficulty;
      opt.innerHTML = texts[difficultyMap[difficulty]] || difficulty;
      this.difficultySelect.appendChild(opt);
    });
    
    // 设置选中的难度
    this.difficultySelect.value = this.config.difficulty;
  }

  // 更新边界模式下拉框选项
  updateBorderModeOptions() {
    const lang = this.config.language;
    const texts = this.i18n[lang];
    
    // 更新选项文本
    const dieOption = this.borderModeSelect.querySelector('option[value="die"]');
    const wrapOption = this.borderModeSelect.querySelector('option[value="wrap"]');
    
    if (dieOption) dieOption.innerText = texts.dieOnBorder;
    if (wrapOption) wrapOption.innerText = texts.wrapAround;
    
    // 设置选中的边界模式
    this.borderModeSelect.value = this.config.borderMode;
  }

  // 更新分数显示（考虑语言）
  updateScoreDisplay() {
    const lang = this.config.language;
    const texts = this.i18n[lang];
    
    this.scoreElement.innerText = `${texts.score}: ${this.score}`;
    this.bestscoreElement.innerText = `${texts.bestScore}: ${this.getBestScore()}`;
  }

  selectElements() {
    this.modal = document.querySelector(".modal");
    this.canvas = document.querySelector("#board");
    this.ctx = this.canvas.getContext("2d");
    this.scoreElement = document.querySelector("#score");
    this.bestscoreElement = document.querySelector("#best-score");
    this.themeselect = document.querySelector("#theme");
    this.difficultySelect = document.querySelector("#difficulty");
    this.languageSelect = document.querySelector("#language");
    this.borderModeSelect = document.querySelector("#borderMode");
    this.boardWidthInput = document.querySelector("#boardWidth");
    this.boardHeightInput = document.querySelector("#boardHeight");
    this.overlay = document.querySelector("#overlay");
    this.toggleButton = document.querySelector("#toggleButton");
    this.leaderScore = document.querySelector("#leader__score");
    this.overlayHead = document.querySelector("#overlay__head");
    this.selectElems = document.querySelectorAll(".option select");
    this.audioButton = document.querySelector("#audio");
    this.CButton = document.querySelector("#ControlButton");
    this.OButton = document.querySelector("#ObjectiveButton");
    this.Coverlay = document.querySelector("#overlay_control");
    this.Ooverlay = document.querySelector("#overlay_objective");
    this.m1Button = document.querySelector("#MainButton1");
    this.m2Button = document.querySelector("#MainButton2");
  }

  setupTheme() {
    this.updateThemeOptions();
  }

  setupDifficulty() {
    this.updateDifficultyOptions();
  }

  setupLanguage() {
    // 设置语言下拉框
    this.languageSelect.value = this.config.language;
  }

  setupBorderMode() {
    this.updateBorderModeOptions();
  }

  setupBoardSize() {
    // 设置画布大小输入框
    this.boardWidthInput.value = this.config.boardWidth;
    this.boardHeightInput.value = this.config.boardHeight;
  }

  selectTheme(e) {
    this.config.theme = e.target.value;
    this.selectedTheme = this.themes[this.config.theme];
    this.bgColor = this.selectedTheme["bg"];
    this.snakeColor = this.selectedTheme["snake"];
    this.foodColor = this.selectedTheme["food"];
    this.selectElems.forEach((element) => {
      element.style.backgroundColor = this.selectedTheme["bg"];
      element.style.color = this.selectedTheme["snake"];
    });
    this.saveConfig();
    this.draw();
  }

  selectDifficulty(e) {
    this.config.difficulty = e.target.value;
    this.fps = this.difficulties[this.config.difficulty];
    console.log(this.fps);
    this.saveConfig();
    this.playing = false;
    this.update();
    this.reset();
  }

  selectLanguage(e) {
    this.config.language = e.target.value;
    this.saveConfig();
    this.updateLanguage();
    this.updateScoreDisplay();
    this.draw();
  }

  selectBorderMode(e) {
    this.config.borderMode = e.target.value;
    this.snake.setBorderMode(this.config.borderMode);
    this.saveConfig();
  }

  selectBoardSize() {
    // 获取输入值并验证
    let width = parseInt(this.boardWidthInput.value);
    let height = parseInt(this.boardHeightInput.value);
    
    // 验证范围：5-30
    width = Math.max(5, Math.min(30, width));
    height = Math.max(5, Math.min(30, height));
    
    // 更新输入框值
    this.boardWidthInput.value = width;
    this.boardHeightInput.value = height;
    
    // 更新配置
    this.config.boardWidth = width;
    this.config.boardHeight = height;
    this.saveConfig();
    
    // 更新游戏参数
    this.cols = width;
    this.rows = height;
    
    // 重新计算canvas大小（每个格子20px）
    this.canvas.width = width * 20;
    this.canvas.height = height * 20;
    
    // 重置游戏
    this.reset();
  }

  update() {
    if (!this.playing) return;
    // Handles accidental button presses
    this.changedDirection = false;

    this.snake.foodPosition = this.food.getFood;
    this.snake.move();
    this.checkCollision();
  }

  reset() {
    this.clearBoard();
    this.playing = true;
    delete this.snake;
    this.modal.style.display = "none";
    this.snake = new Snake(this.rows, this.cols);
    this.snake.setBorderMode(this.config.borderMode);
    // 重新生成食物，确保位置在新的网格范围内
    this.food.randomFood(this.cols, this.rows);
    this.score = 0;
    this.updateScoreDisplay();
    this.update();
    this.draw();
  }

  updateScore() {
    this.checkBestScore();
    this.updateScoreDisplay();
  }

  getBestScore() {
    if (!localStorage.getItem("best_score")) return 0;
    return parseInt(localStorage.getItem("best_score"));
  }

  checkBestScore() {
    if (this.score > this.getBestScore()) {
      localStorage.setItem("best_score", this.score.toString());
    }
  }

  drawSquare(x, y, color, lineWidth = 1) {
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = "black";
    this.ctx.lineWidth = lineWidth;
    this.ctx.fillRect(x * 20, y * 20, 20, 20);
    this.ctx.strokeRect(x * 20, y * 20, 20, 20);
  }

  drawFood() {
    this.drawSquare(this.food.getFood.x, this.food.getFood.y, this.foodColor);
  }

  drawSnake() {
    for (let box of this.snake.getSnakeBody) {
      this.drawSquare(box.x, box.y, this.snakeColor);
    }
  }

  draw() {
    // Drawing stuff here
    if (!this.playing) return;
    this.clearBoard();
    this.drawSnake();
    this.drawFood();
  }

  checkCollision() {
    if (this.snake.foodCollision) {
      this.food.randomFood(this.cols, this.rows);
      if (this.snake.containsFood(this.food.getFood)) {
        // Recursively calls itself if food lies inside snake's body
        this.checkCollision();
      }
      if (this.soundOn) playSnakeEatingSound();
      this.score++;
      this.updateScore();
      this.snake.removeFoodCollision();
      this.snake.foodPosition = this.food.getFood;
    }
    
    // 检查边界碰撞（仅在die模式下）
    if (this.snake.borderCollision) {
      if (this.soundOn) playGameOverSound();
      this.modal.style.display = "inline";
      this.playing = false;
      this.gameoverCooldown = true;
      // Avoids accidental presses
      setInterval(() => (this.gameoverCooldown = false), 1000);
      return;
    }
    
    if (this.snake.selfCollision) {
      if (this.soundOn) playGameOverSound();
      this.modal.style.display = "inline";
      this.playing = false;
      this.gameoverCooldown = true;
      // Avoids accidental presses
      setInterval(() => (this.gameoverCooldown = false), 1000);
    }
  }

  clearBoard() {
    const canvasWidth = this.cols * 20;
    const canvasHeight = this.rows * 20;
    
    this.ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    for (let i = 0; i < this.cols; i++)
      for (let j = 0; j < this.rows; j++) {
        this.drawSquare(i, j, this.bgColor, 0.2);
      }
  }

  init() {
    this.initDom();
  }

  addEventListeners() {
    this.themeselect.addEventListener("change", this.selectTheme.bind(this));
    this.difficultySelect.addEventListener(
      "change",
      this.selectDifficulty.bind(this)
    );
    this.languageSelect.addEventListener("change", this.selectLanguage.bind(this));
    this.borderModeSelect.addEventListener("change", this.selectBorderMode.bind(this));
    
    // 画布大小输入框事件
    const handleBoardSizeChange = () => {
      this.selectBoardSize();
    };
    
    this.boardWidthInput.addEventListener("change", handleBoardSizeChange);
    this.boardHeightInput.addEventListener("change", handleBoardSizeChange);
    this.boardWidthInput.addEventListener("blur", handleBoardSizeChange);
    this.boardHeightInput.addEventListener("blur", handleBoardSizeChange);
    
    this.toggleButton.addEventListener("click", this.handleToggle.bind(this));
    this.audioButton.addEventListener("click", () => {
      this.soundOn = !this.soundOn;
      this.config.soundOn = this.soundOn;
      this.audioButton.checked = this.soundOn;
      this.saveConfig();
      console.log("clicked sound");
    });
    this.CButton.addEventListener("click", this.handleToggleControl.bind(this));
    this.OButton.addEventListener(
      "click",
      this.handleToggleObjective.bind(this)
    );
    this.m1Button.addEventListener("click", this.handleToggleMain.bind(this));
    this.m2Button.addEventListener("click", this.handleToggleMain.bind(this));
  }

  initDom() {
    this.addEventListeners();
    this.updateScoreDisplay();
    this.setupLanguage();
    this.setupTheme();
    this.setupDifficulty();
    this.setupBorderMode();
    this.setupBoardSize();
    this.updateLanguage();

    this.audioButton.checked = this.config.soundOn;
    this.leaderScore.innerText = this.getBestScore();
    
    // 初始化主题颜色
    this.selectedTheme = this.themes[this.config.theme];
    this.snakeColor = this.selectedTheme["snake"];
    this.foodColor = this.selectedTheme["food"];
    this.bgColor = this.selectedTheme["bg"];
    
    // 初始化canvas大小
    this.canvas.width = this.config.boardWidth * 20;
    this.canvas.height = this.config.boardHeight * 20;
    
    this.selectElems.forEach((element) => {
      element.style.backgroundColor = this.selectedTheme["bg"];
      element.style.color = this.selectedTheme["snake"];
    });
  }

  toggleOverlay() {
    if (this.soundOn) {
      playButtonClickSound();
    }
    this.overlay.classList.toggle("visible");
    this.overlay.style.visibility = "visible";
    this.Ooverlay.style.visibility = "hidden";
    this.Coverlay.style.visibility = "hidden";
  }

  input() {
    window.addEventListener("keydown", (e) => {
      const key = e.key;
      if (!this.playing && !this.gameoverCooldown && !this.paused) {
        this.reset();
      }
      if (this.changedDirection) return;
      console.log(this.currDir);
      switch (key) {
        case "w":
        case "ArrowUp":
          if (this.currDir === direction.DOWN) return;
          if (this.soundOn) playMoveSound();
          this.changedDirection = true;
          this.snake.changeVelocity = directionEnum.UP;
          this.currDir = direction.UP;
          break;

        case "ArrowLeft":
        case "a":
          if (this.currDir === direction.RIGHT) return;
          if (this.soundOn) playMoveSound();
          this.changedDirection = true;
          this.snake.changeVelocity = directionEnum.LEFT;
          this.currDir = direction.LEFT;
          break;

        case "ArrowDown":
        case "s":
          if (this.currDir === direction.UP) return;
          if (this.soundOn) playMoveSound();
          this.changedDirection = true;
          this.snake.changeVelocity = directionEnum.DOWN;
          this.currDir = direction.DOWN;
          break;

        case "ArrowRight":
        case "d":
          if (this.currDir === direction.LEFT) return;
          if (this.soundOn) playMoveSound();
          this.changedDirection = true;
          this.snake.changeVelocity = directionEnum.RIGHT;
          this.currDir = direction.RIGHT;
          break;

        case "Escape":
          this.paused = !this.paused;
          if (this.playing) {
            this.paused = true;
          } else {
            this.paused = false;
          }
          this.playing = !this.playing;
          this.toggleOverlay();
          const lang = this.config.language;
          const texts = this.i18n[lang];
          this.toggleButton.innerText = texts.resume;
          break;
      }
    });
  }

  handleToggle() {
    if (!this.playing) {
      this.paused = false;
    } else {
      this.playing = true;
    }
    this.playing = !this.playing;
    this.toggleOverlay();
  }

  toggleOverlayControl() {
    if (this.soundOn) {
      playButtonClickSound();
    }
    this.Coverlay.classList.toggle("visible");
    this.Coverlay.style.visibility = "visible";
    this.overlay.style.visibility = "hidden";
    this.Ooverlay.style.visibility = "hidden";
  }

  toggleOverlayObjective() {
    if (this.soundOn) {
      playButtonClickSound();
    }
    this.Ooverlay.classList.toggle("visible");
    this.Ooverlay.style.visibility = "visible";
    this.overlay.style.visibility = "hidden";
    this.Coverlay.style.visibility = "hidden";
  }

  handleToggleObjective() {
    this.paused = false;
    this.playing = true;
    this.toggleOverlayObjective();
  }

  handleToggleControl() {
    this.paused = false;
    this.playing = true;
    this.toggleOverlayControl();
  }

  handleToggleMain() {
    this.playing = true;
    this.toggleOverlay();
  }
}
