const canvas = document.getElementById("dino-game")
const context = canvas.getContext("2d")

const SPRITE_FRAME_SIZE = 256
const DINO_SCALE = 0.5
const GROUND = canvas.height
const GRAVITY = 1
const JUMP_FORCE = 20
let gameSpeed = 3

const dino = {
    image: new Image(),
    size: SPRITE_FRAME_SIZE * DINO_SCALE,
    drawX: 0,
    drawY: 0,
    groundY: 0,
    velocityY: 0,
    isOnGround: true,
    frameColumn: 0,
    frameRow: 0
}

dino.image.src = "assets/images/dino.png"
dino.groundY = GROUND - dino.size
dino.drawY = dino.groundY 

const obstacle = {
    x: canvas.width,
    y: 0,
    width: 30,
    height: 50,
    color: "red"
}

obstacle.y = GROUND - obstacle.height

function drawObstacle(){
    context.fillStyle = obstacle.color
    context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
}

function drawDino(){
    const spriteX = dino.frameColumn * SPRITE_FRAME_SIZE
    const spriteY = dino.frameRow * SPRITE_FRAME_SIZE

    context.drawImage(dino.image, spriteX, spriteY, SPRITE_FRAME_SIZE, SPRITE_FRAME_SIZE, dino.drawX, dino.drawY, dino.size, dino.size)
}

function gameLoop(){
    context.clearRect(0, 0, canvas.width, canvas.height)
    dino.velocityY += GRAVITY
    dino.drawY += dino.velocityY
    if(dino.drawY >= dino.groundY){
        dino.drawY = dino.groundY
        dino.velocityY = 0
        dino.isOnGround = true
    }

    if(obstacle.x + obstacle.width < 0){
        obstacle.x = canvas.width
    }
    obstacle.x -= gameSpeed

    drawObstacle()
    drawDino()    
    requestAnimationFrame(gameLoop)
}

function jump(){
    if(dino.isOnGround){
        dino.velocityY = -JUMP_FORCE
        dino.isOnGround = false
    }
}

document.addEventListener("keydown", (event) => {
    if(event.code === "Space" || event.code === "ArrowUp"){
        event.preventDefault()
        jump()
    }
})

dino.image.addEventListener("load", gameLoop)