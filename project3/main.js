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
let washScene, background;
let dressUpScene;
let gameOverScene;

//assigns classes here otherwise it blows up

//---WASH SCENE---
const customer = new Character();
customer.dried = false;
customer.wet = false;
const towel = new Towel();
const showerHead = new ShowerHead();
const closetProgress = new PIXI.Text({ text: "To The Closet!" });

//---DRESS UP SCENE---
const dressUpDoll = new DressUpDoll();

//-Clothing Array-
let clothingArray = [];
const shirt = new Shirt();
const pants = new Pants();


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
        towel: "images/towell.png",
        dressUpDoll: "images/blissFullBody.png"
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

    washScene = new PIXI.Container();
    washScene.visible = false;
    stage.addChild(washScene);

    dressUpScene = new PIXI.Container();
    dressUpScene.visible = false;
    stage.addChild(dressUpScene);

    createLabelsAndButtons();
    createSalonScene();
    createClosetScene();

    app.ticker.add(gameLoop);
}

//this creates the salon scene
function createSalonScene(){
    //adds child to scene and assigns starter textures
    //creates character
    washScene.addChild(customer);
    customer.texture = (assets.dirtyCharacter)

    //creates towel and shower tools
    washScene.addChild(towel);
    towel.texture = (assets.towel);
    washScene.addChild(showerHead);
    showerHead.texture = (assets.showerHead);
}

//creates closet scene
function createClosetScene(){
    dressUpScene.addChild(dressUpDoll);
    dressUpDoll.texture = (assets.dressUpDoll)
        
    dressUpScene.addChild(shirt);
    dressUpScene.addChild(pants);
}

function toCloset(){
    if (customer.dried == true){
        washScene.visible = false;
        dressUpScene.visible = true;
    }
}

function addClothes(){
    //ADD ALL NEW CLOTHES ITEM HERE
    clothingArray.push(new Shirt(assets.towel));
    clothingArray.push(new Shirt(assets.dryingCharacter));
    clothingArray.push(new Pants(assets.showerHead));
}

function createClothesButtons(){
    //sets x start position
    let xPos = 50;
    let buttonArray = [];
    //goes through each article of clothing and makes them into clickable buttons
    for (let index = 0; index < clothingArray.length; index++) {
        const element = clothingArray[index];
        let buttonArray = new PIXI.Sprite({ texture: element.texture});
        buttonArray.x = xPos;
        buttonArray.y = 100;
        buttonArray.eventMode = "static";
        buttonArray.cursor = "pointer";
        buttonArray.addEventListener('click', function () {
            wearItem(element.garmentType,element.texture);
        });
        buttonArray.on("pointerover", (e) => (e.target.alpha = 0.7));
        buttonArray.on("pointerout", (e) => (e.currentTarget.alpha = 1.0));
        buttonArray.zIndex = 2;
        buttonArray.scale = .1;
        dressUpScene.addChild(buttonArray);
        xPos = xPos + 150;
    }
}

//triggered once worn
function wearItem(garmentType, clothesSprite){
    console.log("putting it on and such");
    if(garmentType == "shirt"){
        shirt.texture = clothesSprite;
    }
    if(garmentType == "pants"){
        pants.texture = clothesSprite;
    }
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

    //---WASH SCENE BUTTONS AND BACKGROUNDS---
    let salonBG = new Background(assets.salonInterior);
    washScene.addChild(salonBG);

    closetProgress.x = sceneWidth / 2 - startButton.width / 2;
    closetProgress.y = 100;
    closetProgress.eventMode = "static";
    closetProgress.cursor = "pointer";
    closetProgress.on("pointerup", toCloset);
    closetProgress.on("pointerover", (e) => (e.target.alpha = 0.7));
    closetProgress.on("pointerout", (e) => (e.currentTarget.alpha = 1.0));
    washScene.addChild(closetProgress);
    closetProgress.visible = false;

    //---CLOSET SCENE BUTTONS---
    addClothes();
    createClothesButtons();
    let picture = new PIXI.Text({ text: "Take a Picture!", style: buttonStyle });
    picture.x = sceneWidth / 2 - startButton.width / 2;
    picture.y = 100;
    picture.eventMode = "static";
    picture.cursor = "pointer";
    picture.on("pointerup", screenshot);
    picture.zIndex = 2;
    picture.on("pointerover", (e) => (e.target.alpha = 0.7));
    picture.on("pointerout", (e) => (e.currentTarget.alpha = 1.0));
    dressUpScene.addChild(picture);
        
    let textStyle = {

        fill: 0xffffff,

        fontSize: 18,

        fontFamily: "Futura",

        stroke: { color: 0xff0000, width: 4 },
    }

}

async function screenshot(){
    app.stop();
    const url = await app.renderer.extract.base64(bunnyContainer);
    const a = document.createElement('a');

    document.body.append(a);
    a.download = 'screenshot';
    a.href = url;
    a.click();
    a.remove();
    app.start();
}

function startGame() {
    startScene.visible = false;
    washScene.visible = true;
}

function gameLoop() {
    // #1 - Calculate "delta time"
    let dt = 1 / app.ticker.FPS;
    if (dt > 1 / 12) dt = 1 / 12;

    //MAIN GAME SCENE
    if (washScene.visible){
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
            closetProgress.visible = true;
        }
    }
}


//----TOWEL AND SHOWERHEAD SCRIPTS----

let dragTarget = null;
app.stage.eventMode = 'static';
app.stage.on('pointerup', onDragEnd);
app.stage.on('pointerupoutside', onDragEnd);

//Dragging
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

//Distance Calculation
function distanceBetweenTwoPoints(p1, p2) {
    const a = p1.x - p2.x;
    const b = p1.y - p2.y;

    return Math.hypot(a, b);
}
