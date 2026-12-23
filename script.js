const canvas = document.getElementById("dino-game")
const context = canvas.getContext("2d")

// Menú principal
const mainMenu = document.getElementById("main-menu")
const gameScreen = document.getElementById("game-screen")
const playButton = document.getElementById("play-button")

// Menú de pausa
const pauseButton = document.getElementById("pause-button")
const pauseMenu = document.getElementById("pause-menu")
const resumeButton = document.getElementById("resume-button")

// Menú de Game Over
const gameOverMenu = document.getElementById("game-over-menu")
const finalScore = document.getElementById("final-score")
const retryButton = document.getElementById("retry-button")
const gameOverExitButton = document.getElementById("game-over-exit-button")

const SPRITE_FRAME_SIZE = 256

const DINO_SCALE = 0.5
const GROUND = canvas.height
const GRAVITY = 1
const JUMP_FORCE = 20
const MINIMUM_FRAMES_BETWEEN_OBSTACLES = 90
const MAXIMUM_FRAMES_BETWEEN_OBSTACLES = 180
const GROUND_FLIGHT_HEIGHT = 0
const LOW_FLIGHT_HEIGHT = 70
const HIGH_FLIGHT_HEIGHT = 100
const ANIMATION_SPEED = 8
const DUCK_FRAME_COUNT = 4
const RUN_FRAME_COUNT = 6
const DEATH_FRAME_COUNT = 3
const DEATH_FRAME_ROW = 3

let gameSpeed = 5
let timeToNextObstacle = 0
let score = 0
let animationCounter = 0

let obstacles = []
const heightObstacles = [
    GROUND_FLIGHT_HEIGHT,
    LOW_FLIGHT_HEIGHT,
    HIGH_FLIGHT_HEIGHT
]

const dino = {
    image: new Image(),
    size: SPRITE_FRAME_SIZE * DINO_SCALE,
    drawX: 0,
    drawY: 0,
    groundY: 0,
    velocityY: 0,
    isOnGround: true,
    frameColumn: 0,
    frameRow: 0,
    isDead: false,
    hitbox: {
        offsetX: 35,
        offsetY: 40,
        width: 70,
        height: 88
    },
    isDucking: false,
    hitboxDuck: {
        offsetX: 18,
        offsetY: 78,
        width: 98,
        height: 50
    }
}

dino.image.src = "assets/images/dino.png"
dino.groundY = GROUND - dino.size
dino.drawY = dino.groundY

const groundObstacle = {
    x: canvas.width,
    y: 0,
    width: 30,
    height: 50,
    color: "red",
    passed: false
}

const airObstacle = {
    x: canvas.width,
    y: 0,
    width: 30,
    height: 20,
    color: "blue",
    passed: false
}

const GAME_STATES = {
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameOver",
    RANKING: "ranking"
}

let gameState = GAME_STATES.MENU

function startGame(){
    mainMenu.hidden = true
    gameScreen.hidden = false

    gameState = GAME_STATES.PLAYING
}

function drawObstacles(){
    obstacles.forEach((obstacle) => {
        context.fillStyle = obstacle.color
        context.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        )
    })
}

function drawDino(){
    const spriteX = dino.frameColumn * SPRITE_FRAME_SIZE
    const spriteY = dino.frameRow * SPRITE_FRAME_SIZE

    context.drawImage(
        dino.image,
        spriteX,
        spriteY,
        SPRITE_FRAME_SIZE,
        SPRITE_FRAME_SIZE,
        dino.drawX,
        dino.drawY,
        dino.size,
        dino.size
    )
}

function drawScore(){
    context.font = "24px monospace"
    context.fillStyle = "black"
    context.textAlign = "right"

    context.fillText(
        `Puntuación: ${score}`,
        canvas.width - 20,
        30
    )
}

function addObstacle(){
    const index = getRandomNumber(0, heightObstacles.length - 1)
    const flightHeight = heightObstacles[index]

    if(flightHeight === GROUND_FLIGHT_HEIGHT){
        groundObstacle.y = GROUND - groundObstacle.height
        obstacles.push({...groundObstacle})

    } else if(flightHeight === LOW_FLIGHT_HEIGHT){
        airObstacle.y = GROUND - airObstacle.height - LOW_FLIGHT_HEIGHT
        obstacles.push({...airObstacle})

    } else{
        airObstacle.y = GROUND - airObstacle.height - HIGH_FLIGHT_HEIGHT
        obstacles.push({...airObstacle})
    }
}

function updateObstacles(){
    obstacles.forEach((obstacle) => {
        obstacle.x -= gameSpeed
    })

    obstacles = obstacles.filter((obstacle) => {
        return obstacle.x + obstacle.width > 0
    })
}

function updateDino(){
    dino.velocityY += GRAVITY
    dino.drawY += dino.velocityY

    if(dino.drawY >= dino.groundY){
        dino.drawY = dino.groundY
        dino.velocityY = 0
        dino.isOnGround = true
    }
}
function updateAnimation(){
    animationCounter++

    if(animationCounter >= ANIMATION_SPEED){

        if(dino.isDead){
            dino.frameRow = DEATH_FRAME_ROW

            if(dino.frameColumn < DEATH_FRAME_COUNT - 1){
                dino.frameColumn++
            } else{
                gameOver()
            }

        } else if(dino.isDucking){
            dino.frameRow = 2
            dino.frameColumn =
                (dino.frameColumn + 1) % DUCK_FRAME_COUNT

        } else if(dino.isOnGround){
            dino.frameRow = 0
            dino.frameColumn =
                (dino.frameColumn + 1) % RUN_FRAME_COUNT

        } else{
            dino.frameRow = 0
            dino.frameColumn = 0
        }

        animationCounter = 0
    }
}
function getRandomNumber(minimum, maximum){
    return Math.floor(Math.random() * (maximum - minimum + 1) + minimum)
}

function spawnObstacles(){
    timeToNextObstacle--

    if(timeToNextObstacle <= 0){
        addObstacle()

        timeToNextObstacle = getRandomNumber(
            MINIMUM_FRAMES_BETWEEN_OBSTACLES,
            MAXIMUM_FRAMES_BETWEEN_OBSTACLES
        )
    }
}

function checkCollisions(){
    let hitboxX = 0
    let hitboxY = 0

    if(dino.isDucking){
        hitboxX = dino.drawX + dino.hitboxDuck.offsetX
        hitboxY = dino.drawY + dino.hitboxDuck.offsetY
    } else{
        hitboxX = dino.drawX + dino.hitbox.offsetX
        hitboxY = dino.drawY + dino.hitbox.offsetY
    }

    obstacles.forEach((obstacle) =>{
        const isOverlappingHorizontally = hitboxX < obstacle.x + obstacle.width && hitboxX + dino.hitbox.width > obstacle.x
        const isOverlappingVertically = hitboxY < obstacle.y + obstacle.height && hitboxY + dino.hitbox.height > obstacle.y

      if(isOverlappingHorizontally && isOverlappingVertically && !dino.isDead){
        gameSpeed = 0
        dino.isDead = true
        dino.frameRow = DEATH_FRAME_ROW
        dino.frameColumn = 0
        animationCounter = 0
    }
        })    
}
function updateScore(){
    const hitboxX = dino.drawX + Math.min(
        dino.hitbox.offsetX,
        dino.hitboxDuck.offsetX
    )

    obstacles.forEach((obstacle) => {
        if(!obstacle.passed && obstacle.x + obstacle.width <= hitboxX){
            score++
            obstacle.passed = true
        }
    })
}

function gameLoop(){
    if(gameState === GAME_STATES.PLAYING){

        context.clearRect(0, 0, canvas.width, canvas.height)

        if(gameSpeed > 0){
            spawnObstacles()
            updateDino()
            updateObstacles()
            checkCollisions()

            if(gameSpeed > 0){
                updateScore()
            }
        }

        updateAnimation()

        drawObstacles()
        drawDino()
        drawScore()
    }

    requestAnimationFrame(gameLoop)
}

function pauseGame(){
    if(gameState === GAME_STATES.PLAYING && !dino.isDead){

        gameState = GAME_STATES.PAUSED

        pauseMenu.hidden = false
        pauseButton.hidden = true
    }
}

function resumeGame(){
    if(gameState === GAME_STATES.PAUSED){

        gameState = GAME_STATES.PLAYING

        pauseMenu.hidden = true
        pauseButton.hidden = false
    }
}

function gameOver(){

    console.log("Game Over ejecutado", score)

    gameState = GAME_STATES.GAME_OVER

    finalScore.textContent = `Puntuación final: ${score}`

    gameOverMenu.hidden = false
    pauseButton.hidden = true
}

function jump(){
    if(dino.isOnGround && gameSpeed > 0 && gameState === GAME_STATES.PLAYING){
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

document.addEventListener("keydown", (event) => {
    if(event.code === "ArrowDown"){
        event.preventDefault()

        if(gameSpeed > 0 && !dino.isDucking){
            dino.isDucking = true
            dino.frameRow = 2
            dino.frameColumn = 0
            animationCounter = 0
            gameState === GAME_STATES.PLAYING
    }
}
})

document.addEventListener("keydown", (event) => {
    if(event.code === "ArrowDown"){
        event.preventDefault()

        if(gameSpeed > 0 && !dino.isDucking && gameState === GAME_STATES.PLAYING){
            dino.isDucking = true
            dino.frameRow = 2
            dino.frameColumn = 0
            animationCounter = 0
        }
    }
})

document.addEventListener("keyup", (event) => {
    if(event.code === "ArrowDown" && gameSpeed > 0 && gameState === GAME_STATES.PLAYING){
        dino.isDucking = false
        dino.frameRow = 0
        dino.frameColumn = 0
        animationCounter = 0
    }
})
dino.image.addEventListener("load", gameLoop)
playButton.addEventListener("click", startGame)
pauseButton.addEventListener("click", pauseGame)
resumeButton.addEventListener("click", resumeGame)
