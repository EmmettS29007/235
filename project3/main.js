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
let gameScene, background;
let gameOverScene;

//assigns classes here otherwise it blows up
//makes it a global variable I GUESS
const customer = new Character();
customer.dried = false;
customer.wet = false;
const towel = new Towel();
const showerHead = new ShowerHead();

// Load all assets
loadImages();

async function loadImages() {
    // https://pixijs.com/8.x/guides/components/assets#loading-multiple-assets
    PIXI.Assets.addBundle("sprites", {
        wetCharacter: "images/wetRody.jpg",
        dryingCharacter: "images/dryingRody.jpg",
        dirtyCharacter: "images/dirtyRody.jpg",
        cleanCharacter: "images/cleanRody.jpg",
        salonInterior: "images/salonInterior.jpg",
        showerHead: "images/showerHead.png",
        towel: "images/towell.png"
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

    //setting up start scene
    startScene = new PIXI.Container();
    stage.addChild(startScene);

    gameScene = new PIXI.Container();
    gameScene.visible = false;
    stage.addChild(gameScene);

    createLabelsAndButtons();
    createSalonScene();

    app.ticker.add(gameLoop);
}

//this creates the salon scene
function createSalonScene(){
    //adds child to scene and assigns starter textures

    //creates character
    gameScene.addChild(customer);
    customer.texture = (assets.dirtyCharacter)

    //creates towel and shower tools
    gameScene.addChild(towel);
    towel.texture = (assets.towel);
    gameScene.addChild(showerHead);
    showerHead.texture = (assets.showerHead);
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
        text: "Play!",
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

    // 1C make start game button

    let startButton = new PIXI.Text({ text: "To The Salon!", style: buttonStyle });
    startButton.x = sceneWidth / 2 - startButton.width / 2;

    startButton.y = sceneHeight - 100;

    // Pixi v8: use ‘eventMode' instead of ‘interactive’, ‘cursor’ instead of ‘buttonMode.
    startButton.eventMode = "static";

    startButton.cursor = "pointer";

    startButton.on("pointerup", startGame);

    startButton.on("pointerover", (e) => (e.target.alpha = 0.7));
    startButton.on("pointerout", (e) => (e.currentTarget.alpha = 1.0));
    startScene.addChild(startButton);

    let salonBG = new Background(assets.salonInterior);
    gameScene.addChild(salonBG);

    let textStyle = {

        fill: 0xffffff,

        fontSize: 18,

        fontFamily: "Futura",

        stroke: { color: 0xff0000, width: 4 },
    }

}

function startGame() {
    startScene.visible = false;
    gameScene.visible = true;
}

function gameLoop() {
    // #1 - Calculate "delta time"
    let dt = 1 / app.ticker.FPS;
    if (dt > 1 / 12) dt = 1 / 12;

    //MAIN GAME SCENE
    if (gameScene.visible){
        console.log(distanceBetweenTwoPoints(customer, showerHead));
        //checks if character can be made wet
        if (distanceBetweenTwoPoints(customer, showerHead)<=120){
            customer.texture = (assets.wetCharacter);
            customer.dried = false;
            customer.wet = true;
        }

        //checks if character can be dried
        if (distanceBetweenTwoPoints(customer, towel)<=120 && customer.wet == true){
            customer.texture = (assets.dryingCharacter);
            customer.dried = true;
            customer.wet == false;
        }

        //checks if character is dried and the towel is away
        if (distanceBetweenTwoPoints(customer, towel)>=120 && customer.dried == true){
            customer.texture = (assets.cleanCharacter);
        }
    }
}


let dragTarget = null;

app.stage.eventMode = 'static';
app.stage.on('pointerup', onDragEnd);
app.stage.on('pointerupoutside', onDragEnd);

//dragging code for towel and shower

function onDragMove(event) {
  if (dragTarget) {
    dragTarget.parent.toLocal(event.global, null, dragTarget.position);
  }
}

function onDragStart() {
  // store a reference to the data
  // the reason for this is because of multitouch
  // we want to track the movement of this particular touch
  // this.data = event.data;
  this.alpha = 0.5;
  dragTarget = this;
  app.stage.on('pointermove', onDragMove);
}

function onDragEnd() {
  if (dragTarget) {
    app.stage.off('pointermove', onDragMove);
    dragTarget.alpha = 1;
    dragTarget = null;
  }
}

//collision code

// Calculate the distance between two given points
function distanceBetweenTwoPoints(p1, p2) {
    const a = p1.x - p2.x;
    const b = p1.y - p2.y;

    return Math.hypot(a, b);
}
