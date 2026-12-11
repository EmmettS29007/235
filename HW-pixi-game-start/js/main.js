// We will use `strict mode`, which helps us by having the browser catch many common JS mistakes
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
"use strict";
const app = new PIXI.Application();

let sceneWidth, sceneHeight;

// aliases
let stage;
let assets;

// game variables
let startScene;
let gameScene, ship, scoreLabel, lifeLabel, shootSound, hitSound, fireballSound;
let gameOverScene;

let circles = [];
let bullets = [];
let aliens = [];
let explosions = [];
let explosionTextures;
let score = 0;
let life = 100;
let levelNum = 1;
let paused = true;
var endScoreLabel;

let tripleFire = false;

// Load all assets
loadImages();

async function loadImages() {
    // https://pixijs.com/8.x/guides/components/assets#loading-multiple-assets
    PIXI.Assets.addBundle("sprites", {
        spaceship: "images/spaceship.png",
        explosions: "images/explosions.png",
        move: "images/move.png",
    });

    // The second argument is a callback function that is called whenever the loader makes progress.
    assets = await PIXI.Assets.loadBundle("sprites", (progress) => {
        console.log(`progress=${(progress * 100).toFixed(2)}%`); // 0.4288 => 42.88%
    });

    setup();
}

async function setup() {
    await app.init({ width: 600, height: 600 });

    document.body.appendChild(app.canvas);

    stage = app.stage;
    sceneWidth = app.renderer.width;
    sceneHeight = app.renderer.height;

    startScene = new PIXI.Container();
    stage.addChild(startScene);

    gameScene = new PIXI.Container();
    gameScene.visible = false;
    stage.addChild(gameScene);

    gameOverScene = new PIXI.Container();
    gameOverScene.visible = false;
    stage.addChild(gameOverScene);

    createLabelsAndButtons();

    // #5 - Create ship
    ship = new Ship(assets.spaceship);
    gameScene.addChild(ship);

    // #6 - Load Sounds
    shootSound = new Howl({
        src: ["sounds/shoot.wav"],
    });

    hitSound = new Howl({
        src: ["sounds/hit.mp3"],
    });

    fireballSound = new Howl({
        src: ["sounds/fireball.mp3"],
    });

    // #7 - Load sprite sheet
    explosionTextures = loadSpriteSheet();

    // #8 - Start update loop
    app.ticker.add(gameLoop);
}

function createLabelsAndButtons() {
    // Pixi v8 text style: stroke is an OBJECT (not "strokeThickness' like v7).
    let buttonStyle = {
        fill: 0xff0000,
        fontSize: 48,
        fontFamily: "Verdana",
    };

    // 1 set up startScene
    // 1A make top start label
    let startLabell = new PIXI.Text({
        text: "Circle Blast!",
        style: {
            fill: 0xffffff,
            fontSize: 96,
            fontFamily: "Verdana",
            stroke: { color: 0xff0000, width: 6 },
        },
    });
    startLabell.x = 50;
    startLabell.y = 120;
    startScene.addChild(startLabell);

    // 1B make middle start label
    let startLabel2 = new PIXI.Text({
        text: "R U worthy..?",
        style: {
            fill: 0xffffff,
            fontSize: 32,
            fontFamily: "Verdana",
            fontStyle: "italic",
            stroke: { color: 0xff0000, width: 6 },
        },
    });
    startLabel2.x = 185;
    startLabel2.y = 300;
    startScene.addChild(startLabel2);

    // 1C make start game button

    let startButton = new PIXI.Text({ text: "Enter, if you dare!", style: buttonStyle });
    startButton.x = sceneWidth / 2 - startButton.width / 2;

    startButton.y = sceneHeight - 100;

    // Pixi v8: use ‘eventMode' instead of ‘interactive’, ‘cursor’ instead of ‘buttonMode.
    startButton.eventMode = "static";

    startButton.cursor = "pointer";

    startButton.on("pointerup", startGame);

    startButton.on("pointerover", (e) => (e.target.alpha = 0.7));
    startButton.on("pointerout", (e) => (e.currentTarget.alpha = 1.0));
    startScene.addChild(startButton);

    let textStyle = {

        fill: 0xffffff,

        fontSize: 18,

        fontFamily: "Futura",

        stroke: { color: 0xff0000, width: 4 },
    }

    // 2A make score label

    scoreLabel = new PIXI.Text({ text: "", style: textStyle });
    scoreLabel.x = 5;

    scoreLabel.y = 5;

    gameScene.addChild(scoreLabel);

    endScoreLabel = new PIXI.Text({ text: "", style: textStyle });
    increaseScoreBy(0);

    // 2B make life label

    lifeLabel = new PIXI.Text({ text: "", style: textStyle })
    lifeLabel.x = 5;

    lifeLabel.y = 26;

    gameScene.addChild(lifeLabel);

    decreaseLifeBy(0);

    // 3 - set up `gameOverScene`
    // 3A - make game over text
    endScoreLabel.x = 50;

    endScoreLabel.y = 25;

    gameOverScene.addChild(endScoreLabel);


        // 3A - make game over text
    let endScore = new PIXI.Text({
        text: "GAME OVER :(( ",
        style: {
            fill: 0xffffff,
            fontSize: 64,
            fontFamily: "Futura",
            stroke: { color: 0xff0000, width: 6 },
        },
    });
    endScore.x = sceneWidth / 2 - endScore.width / 2;
    endScore.y = sceneHeight / 2 - 230;
    gameOverScene.addChild(endScore);

    // 3B - make "play again?" button
    let playAgainButton = new PIXI.Text({ text: "Play Again?", style: buttonStyle });
    playAgainButton.x = sceneWidth / 2 - playAgainButton.width / 2;
    playAgainButton.y = sceneHeight - 100;
    playAgainButton.eventMode = "static";
    playAgainButton.cursor = "pointer";
    playAgainButton.on("pointerup", startGame); // startGame is a function reference
    playAgainButton.on("pointerover", (e) => (e.target.alpha = 0.7)); // concise arrow function with no brackets
    playAgainButton.on("pointerout", (e) => (e.currentTarget.alpha = 1.0)); // ditto
    gameOverScene.addChild(playAgainButton);
}

function startGame() {
    startScene.visible = false;
    gmaeOverScene.visible = false;
    gameScene.visible = false;
}

function increaseScoreBy(value) {
    score += value;
    scoreLabel.text = `Score: ${score}`;
    endScoreLabel.text = `END SCORE: ${score}`;
}

function decreaseLifeBy(value) {
    life -= value;
    life = parseInt(life);
    lifeLabel.text = `Life: ${life}%`;
}

function gameLoop() {
    if (paused) return; // keep this commented out for now

    // #1 - Calculate "delta time"
    let dt = 1 / app.ticker.FPS;
    if (dt > 1 / 12) dt = 1 / 12;

    // #2 - Move Ship
    let mousePosition = app.renderer.events.pointer.global;

    let amt = 6 * dt;

    let newX = lerp(ship.x, mousePosition.x, amt);
    let newY = lerp(ship.y, mousePosition.y, amt);

    let w2 = ship.width / 2;
    let h2 = ship.height / 2;
    ship.x = clamp(newX, 0 + w2, sceneWidth - w2);
    ship.y = clamp(newY, 0 + h2, sceneHeight - h2);

    // #3 - Move Circles
    for (let c of circles) {
        c.move(dt);
        if (c.x <= c.radius || c.x >= sceneWidth - c.radius) {
            c.reflectX();
            c.move(dt);
        }
        if (c.y <= c.radius || c.y >= sceneWidth - c.radius) {
            c.reflectY();
            c.move(dt);
        }
    }

    // #4 - Move Bullets
    for (let b of bullets) {
        b.move(dt);
    }

    // #5 - Check for Collisions
    for (let c of circles){
        for (let b of bullets){
            if (rectsIntersect(c, b)) {
                fireballSound.play();
                createExplosion(c.x,c.y,64,64);
                gameScene.removeChild(c);
                c.isAlive = false;
                gameScene.removeChild(b);
                b.isAlive = false;
                increaseScoreBy(1);
                break;
            }
        }

        if (c.isAlive && rectsIntersect(c, ship)){
            hitSound.play();
            gameScene.removeChild(c);
            c.isAlive = false;
            decreaseLifeBy(20);
        }
    }

        // #6 - Now do some clean up
        bullets = bullets.filter((b) => b.isAlive);
        circles = circles.filter((c) => c.isAlive);
        explosions = explosions.filter((e) => e.playing);

        // #7 - Is game over?
        if (life <= 0) {
            end();
            return;
        }

        // #8 - Load next level
        if (circles.length == 0) {
            levelNum++;
            loadLevel();
        }

        if(levelNum = 2 && score == 5){
            tripleFire = true;
        }
    }

    function loadLevel() {
        createCircles(levelNum * 5);
    }

    // clicking the button calls startGame()
    function startGame() {
        console.log("startGame called");
        startScene.visible = false;
        gameOverScene.visible = false;
        gameScene.visible = true;
        // Pixi v8: canvas is exposed as ‘app.canvas' (not ‘app.view').
        app.canvas.onclick = fireBullet; //we'll get to this later
        levelNum = 1;
        score = 0;
        life = 100;
        increaseScoreBy(0);
        decreaseLifeBy(0);
        ship.x = 300;
        ship.y = 550;
        loadLevel();
        // Unpause the game — allows gameLoop and events to be active
        setTimeout(() => {
            paused = false;
        }, 50);
    }

    function end() {
        paused = true;

        circles.forEach((c) => gameScene.removeChild(c));
        circles = [];

        bullets.forEach((b) => gameScene.removeChild(b));
        bullets = [];

        explosions.forEach((e) => gameScene.removeChild(e));
        explosions = [];

        app.canvas.onclick = null;

        gameOverScene.visible = true;
        gameScene.visible = false;
    }

    function fireBullet() {
        if (paused) return;


        let b = new Bullet(0xffffff, ship.x, ship.y);
        if (tripleFire){
            let c = new Bullet(0xffffff, ship.x-5, ship.y);
            let d = new Bullet(0xffffff, ship.x+5, ship.y);
            bullets.push(c);
            gameScene.addChild(c);
            bullets.push(d);
            gameScene.addChild(d);
        }
        bullets.push(b);
        gameScene.addChild(b);
        
        shootSound.play();
    }

    function loadSpriteSheet() {
        // The “explosions.png’ texture is already loaded by PIXI.Assets in loadImages().
        // In Pixi v8 we slice sub-textures by constructing new PIXI.Texture objects
        // that share the TextureSource of the loaded sprite sheet.
        let spriteSheet = assets.explosions;
        let width = 64;
        let height = 64;
        let numFrames = 16;
        let textures = [];
        for (let i = 0; i < numFrames; i++) {
        let frame = new PIXI.Texture({
        source: spriteSheet.source,
        frame: new PIXI.Rectangle(i * width, 64, width, height),
        });
        textures. push (frame);
        }

        return textures;
    }

function createExplosion(x, y, frameWidth, frameHeight) {
    let w2 = frameWidth / 2;
    let h2 = frameHeight / 2;
    let expl = new PIXI.AnimatedSprite(explosionTextures);
    expl.x = x - w2; 
    expl.y = y - h2; 
    expl.animationSpeed = 1 / 7;
    expl.loop = false;
    expl.onComplete = () => gameScene.removeChild(expl);
    explosions.push(expl);
    gameScene.addChild(expl);
    expl.play();
}
