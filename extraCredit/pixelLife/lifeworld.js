const lifeworld = {

    init(numCols, numRows) {
        this.numCols = numCols, 
        this.numRows = numRows, 
        this.world = this.buildArray(); 
        this.worldBuffer = this.buildArray(); 
        this.randomSetup();
        console.log("meow!")
    },

    buildArray(){
        let outerArray = []; 
        for (let row = 0; row < this.numRows; row++) {
            let innerArray = []; 
            for (let col= 0; col < this.numCols; col++) {
                innerArray.push(0);
            }
            outerArray.push(innerArray); 
        }
        return outerArray;
    },

    randomSetup(){
        for (let row = 0; row < this.numRows; row++){
            for (let col = 0; col < this.numCols; col++) {
                this.world[row][col] = 0; 
                if (Math.random() < .1) {
                    this.world[row][col] = 1;
                }
            }
        }
    },

    step(){
        for (let row = 0; row < this.numRows; row++){
            for (let col = 0; col < this.numCols; col++) {
                if (getLivingNeighbors(row,col)<2) {
                    if(this.world[row][col]==1){
                        this.worldBuffer[row][col] = 0;
                    }
                }
                else if (getLivingNeighbors(row,col)==2) {
                    if(this.world[row][col]==1){
                        this.worldBuffer[row][col] = 1;
                    }
                }
                else if (getLivingNeighbors(row,col)==3) {
                    this.worldBuffer[row][col] = 1;
                }
                else if (getLivingNeighbors(row,col)>3) {
                    if(this.world[row][col]==1){
                        this.worldBuffer[row][col] = 0;
                    }
                }
                console.log(row+","+col+" is "+  getLivingNeighbors(row,col));
            } 
        }
            
        for (let row = 0; row < this.numRows; row++){
            for (let col = 0; col < this.numCols; col++) {
                //this.world[row][col] = this.worldBuffer[row][col];
            }
        }
    },
}

function getLivingNeighbors(row, col){ 
        //console.log("get living neighbors called on"+ row + ","+col);
        if(row>0 && col>0){
            if(row < this.numRows-1 && col < this.numCols-1){
                let neighborsAlive = 0;
                if (this.world[row][col] == 1){
                    neighborsAlive++;
                }
                if (this.world[row-1][col] == 1){
                    neighborsAlive++;
                }
                if (this.world[row-1][col-1] == 1){
                    neighborsAlive++;
                }
                if (this.world[row][col-1] == 1){
                    neighborsAlive++;
                }
                if (this.world[row+1][col] == 1){
                    neighborsAlive++;
                }
                if (this.world[row+1][col+1] == 1){
                    neighborsAlive++;
                }
                if (this.world[row][col+1] == 1){
                    neighborsAlive++;
                }
                if (this.world[row+1][col-1] == 1){
                    neighborsAlive++;
                }
                if (this.world[row-1][col+1] == 1){
                    neighborsAlive++;
                }
                //console.log(neighborsAlive);
                return neighborsAlive;
            }
            console.log(0);
            return 0;
        }
        console.log(0);
        return 0;
    }

