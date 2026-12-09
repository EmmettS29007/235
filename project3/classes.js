class Background extends PIXI.Sprite {
    constructor(texture, x = 0, y = 0) {
        super(texture);
        this.scale.set(1);
        this.x = x;
        this.y = y;
        this.zIndex = -1;
    }
}

class Character extends PIXI.Sprite {
    constructor(texture, x=250, y=400) {
        super(texture);
        this.anchor.set(.5, .5);
        this.scale.set(.5);
        this.x = x;
        this.y = y;
    }
}

class Towel extends PIXI.Sprite {
    constructor(texture, x=50, y=200) {
        super(texture);
        this.anchor.set(.5, .5);
        this.scale.set(.1);
        this.x = x;
        this.y = y;
        this.eventMode = 'static';
        this.cursor = 'pointer';
        this.on('pointerdown', onDragStart, this);
    }
}

class ShowerHead extends PIXI.Sprite {
    constructor(texture, x=50, y=50) {
        super(texture);
        this.anchor.set(.5, .5);
        this.scale.set(.1);
        this.x = x;
        this.y = y;
        this.eventMode = 'static';
        this.cursor = 'pointer';
        this.on('pointerdown', onDragStart, this);
    }
}

class DressUpDoll extends PIXI.Sprite {
    constructor(texture, x=250, y=400) {
        super(texture);
        this.anchor.set(.5, .5);
        this.scale.set(.5);
        this.x = x;
        this.y = y;
    }
}

class Shirt extends PIXI.Sprite{
        constructor(texture, x=250, y=400) {
        super(texture);
        this.garmentType = "shirt";
        this.anchor.set(.5, .5);
        this.scale.set(.1);
        this.x = x;
        this.y = y;
    }
}

class Pants extends PIXI.Sprite{
        constructor(texture, x=250, y=600) {
        super(texture);
        this.garmentType = "pants";
        this.anchor.set(.5, .5);
        this.scale.set(.1);
        this.x = x;
        this.y = y;
    }
}
