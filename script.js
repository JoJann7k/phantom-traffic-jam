const canvas = document.getElementById("road");
const ctx = canvas.getContext("2d");

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const radius = 160;
const FULL_CIRCLE = Math.PI * 2;

function drawRoad() {
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, FULL_CIRCLE);
  ctx.strokeStyle = "#444444";
  ctx.lineWidth = 42;
  ctx.stroke();

  ctx.beginPath();
  ctx.setLineDash([10, 10]);
  ctx.arc(centerX, centerY, radius, 0, FULL_CIRCLE);
  ctx.strokeStyle = "#cccccc";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCar(car) {
  const x = centerX + Math.cos(car.angle) * radius;
  const y = centerY + Math.sin(car.angle) * radius;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(car.angle + Math.PI / 2);

  ctx.fillStyle = car.color;
  ctx.fillRect(-11, -6, 22, 12);

  ctx.fillStyle = "#222222";
  ctx.fillRect(-4, -4.5, 9, 9);

  ctx.fillStyle = car.braking ? "#ff2222" : "#660000";
  ctx.fillRect(-11, -5, 2, 3);
  ctx.fillRect(-11, 2, 2, 3);

  ctx.restore();
}

let numCars = 18;
let maxSpeed = 95 * 0.00006;
let safeGap = 0.28;
let cars = [];
let currentPart = 1;
let smoothFrames = 0;
let challengeSolved = false;

function resetCars() {

    for (let i = 0; i < numCars; i++) {
        cars.push({angle: (i/ numCars) * FULL_CIRCLE, speed: maxSpeed, color: "#38bdf8", braking: false, brakeTimer: 0});
    }
}

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRoad();

    for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        const nextCar = cars[(i + 1) % cars.length];
        let gap = nextCar.angle - car.angle;
        const wantedGap = 0.15 + car.speed * (safeGap * 90);
        if (gap <= 0){
            gap += 6.283185;
        }
        if (car.brakeTimer > 0) {
            car.braking = true;
            car.brakeTimer -= 1;
            car.speed -= 0.0002;
            if (car.speed < 0){
                car.speed = 0; 
            }
        }
        else if (gap < 0.21){
            car.braking = true;
            car.speed -= 0.00045;
            if (car.speed < 0){
                car.speed = 0;
            }
            if (gap < 0.16 && car.speed > nextCar.speed){
                car.speed = nextCar.speed;
            }
        }
        else if (gap < wantedGap){
            car.braking = car.speed > nextCar.speed + 0.0003;
            car.speed -= 0.00008;
            if (car.speed < 0){
                car.speed = 0;
            }
        }
        else {
            car.braking = false; 
            if (car.speed < maxSpeed){
                car.speed += 0.00004
            }
            if(car.speed > maxSpeed){
                car.speed = maxSpeed;
            }
        }

        car.angle = (car.angle + car.speed) % FULL_CIRCLE;
        drawCar(car);
    }
    
    if (currentPart === 4 && !challengeSolved){
        let brakingCars = 0;
        for (const car of cars) {
            if (car.braking || car.speed < 0.003) {
            brakingCars += 1;
            }
        }

        if (brakingCars === 0) {
            smoothFrames += 1;
        } 
        else {
            smoothFrames = 0;
        }

        if (smoothFrames >= 420) {
            challengeSolved = true;
            winText.classList.remove("hidden");
        }
    }

    requestAnimationFrame(loop);
}

resetCars();
loop();

const resetBtn = document.getElementById("resetBtn");
resetBtn.addEventListener("click", () => {
    cars = [];
    resetCars();
});

const brakeBtn = document.getElementById("brakeBtn");
brakeBtn.addEventListener("click", () => {
    const zufallCar = Math.floor(Math.random() * cars.length);
    cars[zufallCar].braking = true;
    cars[zufallCar].brakeTimer = 60; 
});

const numCarsValue = document.getElementById("numCarsValue");
const numCarsSlider = document.getElementById("numCarsSlider");
numCarsSlider.addEventListener("input", () => {
    const newValue = Number(numCarsSlider.value);
    numCarsValue.textContent = newValue; 
    numCars = newValue;
    cars = [];
    resetCars();
})

const maxSpeedValue = document.getElementById("maxSpeedValue");
const maxSpeedSlider = document.getElementById("maxSpeedSlider");
maxSpeedSlider.addEventListener("input", () => {
    const newValue = Number(maxSpeedSlider.value);
    maxSpeedValue.textContent = newValue; 
    maxSpeed = newValue * 0.00006;
})

const safeGapValue = document.getElementById("safeGapValue");
const safeGapSlider = document.getElementById("safeGapSlider");
safeGapSlider.addEventListener("input", () => {
    const newValue = Number(safeGapSlider.value);
    safeGapValue.textContent = newValue; 
    safeGap = newValue;
})

const part1= document.getElementById("part1");
const part2= document.getElementById("part2");
const part3= document.getElementById("part3");
const part4= document.getElementById("part4");
const prevBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const carButtons = document.getElementById("carButtons");
const controllers = document.getElementById("controllers");

function updatePart (){
    prevBtn.disabled = (currentPart=== 1);
    nextBtn.disabled = (currentPart=== 4);

    part1.classList.toggle("hidden", currentPart !== 1);
    part2.classList.toggle("hidden", currentPart !== 2);
    part3.classList.toggle("hidden", currentPart !== 3);
    part4.classList.toggle("hidden", currentPart !== 4);

    carButtons.classList.toggle("hidden", currentPart !== 1 && currentPart !== 2 && currentPart !== 3);
    controllers.classList.toggle("hidden", currentPart !== 2 && currentPart !== 3 && currentPart !== 4);  
    numCarsSlider.disabled = (currentPart === 4);

    if(currentPart === 4) {
        startChallenge();
    }
    else{
        winText.classList.add("hidden");
        cars = [];
        resetCars ();
    }

    if(currentPart === 1){
        numCars = 18;
        maxSpeed = 95 * 0.00006;
        safeGap = 0.28;

        numCarsValue.textContent = numCars;
        numCarsSlider.value = numCars;
        maxSpeedValue.textContent = maxSpeed / 0.00006;
        maxSpeedSlider.value = maxSpeed / 0.00006;
        safeGapValue.textContent = safeGap;
        safeGapSlider.value = safeGap;
    }
}

prevBtn.addEventListener("click", () => {
    if(currentPart>1){
       currentPart -= 1;
    }
    updatePart();
})

nextBtn.addEventListener("click", () => {
    if(currentPart<4){
        currentPart += 1;
    }
    updatePart();
})

const winText = document.getElementById("wintext");

function startChallenge (){
    numCars = 20;
    maxSpeed = 135 * 0.00006;
    safeGap = 0.22;

    numCarsValue.textContent = numCars;
    numCarsSlider.value = numCars;
    maxSpeedValue.textContent = Math.round(maxSpeed / 0.00006);
    maxSpeedSlider.value = Math.round(maxSpeed / 0.00006);
    safeGapValue.textContent = safeGap;
    safeGapSlider.value = safeGap;

    smoothFrames = 0;
    challengeSolved = false; 
    winText.classList.add("hidden");

    cars = [];
    resetCars();
    cars[0].braking = true; 
    cars[0].brakeTimer = 70;
}

const restartChallengeBtn = document.getElementById("restartChallengeBtn");
restartChallengeBtn.addEventListener("click", () => {
    startChallenge();
})

updatePart(); 