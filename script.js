document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector("canvas");
    let context = canvas.getContext("2d");
    const ROWS = 500;
    const COLS = ROWS*2;
    const width = (canvas.width = COLS)
    const height = (canvas.height = 500)
    const PLAYER_HEIGHT = 200;
    const PLAYER_RADIUS = 100;
    const ARROW_RADIUS = 10;
    const ARROW_HEIGHT = 10;
    const PLAYER_LINE_WIDTH = 6;
    const player = {
        x: canvas.width/2.0,
        y: height,
    }

    const Direction = {
        LEFT: 'LEFT',
        RIGHT: 'RIGHT',
    };

    const SIZE_XSMALL = 12;
    const SIZE_SMALL = 25;
    const SIZE_MEDIUM = 50;
    const SIZE_LARGE = 100;
    const Circles = {
        gone: {
            size: 0,
            color: "#ffffff",
        },
        xsmall: {
            size: SIZE_XSMALL,
            color: "#ea3294",
        },
        small: {
            size: SIZE_SMALL,
            color: "#3e45c5",
        },
        medium: {
            size: SIZE_MEDIUM,
            color: "#d25423",
        },
        large: {
            size: SIZE_LARGE,
            color: "#dc0e0e",
        },
    }
    const game_state = {
        in_progress: false,
        enemies: [],
    }

    context.font="25px ArcadeClassic";  
    context.fillStyle="#000000";
    context.textAlign="center";
    context.save();
    context.fillText("Press Space to Start", canvas.width/2, canvas.height/2);

    window.addEventListener('keydown', (event) => {
        switch (event.code) {
            case 'Space':
                event.preventDefault(); 
                startGame();
                break;
            case 'ArrowLeft':
                event.preventDefault(); 
                if (player.x - PLAYER_RADIUS > 4) {
                    player.x -= 10;
                }
                break;
            case 'ArrowRight':
                event.preventDefault(); 
                if (player.x + PLAYER_RADIUS < width - 4) {
                    player.x += 10;
                }
                break;
        }
    });

    function enemy({x, y, type, velocity}) {
        return {
            x: x,
            y: y,
            type: type,
            velocity: velocity,
        }
    }

    function levelOne() {
        // one medium circle
        game_state.enemies = [
            enemy({
                x: width / 3,
                y: 0,
                type: Circles.medium,
                velocity: {x: 0, y: 1},
            })
        ]
    }

    function drawPlayer() {
        context.beginPath();
        context.strokeStyle="#622590";
        context.lineWidth = PLAYER_LINE_WIDTH;
        context.moveTo(player.x, player.y);
        context.lineTo(player.x, height - PLAYER_HEIGHT);
        context.stroke();
        context.moveTo(player.x - ARROW_RADIUS, height - PLAYER_HEIGHT + ARROW_HEIGHT);
        context.lineTo(player.x, height - PLAYER_HEIGHT);
        context.lineTo(player.x + ARROW_RADIUS, height - PLAYER_HEIGHT + ARROW_HEIGHT);
        context.stroke();
        context.moveTo(player.x-PLAYER_RADIUS, player.y);
        context.lineTo(player.x+PLAYER_RADIUS, player.y);
        context.stroke();
    }

    function drawEnemies() {
        for (const enemy of game_state.enemies) {
            context.beginPath();
            context.arc(enemy.x, enemy.y, enemy.type.size, 0, 2 * Math.PI);
            context.fillStyle=enemy.type.color;
            context.fill();
        }
    }

    function randomNumber(max) {
        return Math.floor(Math.random() * max);
    }

    function resetGameState() {
    }

    function clearCanvas() {
        context.clearRect(0, 0, canvas.width, canvas.height);
    }

    function startGame() {
        if (game_state.in_progress) { return; }
        clearCanvas();
        console.log("Game started");
        resetGameState();
        drawPlayer();
        console.log(game_state);
        game_state.in_progress = true;
        levelOne();
        requestAnimationFrame(tick);
        console.log(game_state);
    }

    function ballCollision() {
        const lost = game_state.enemies.some((enemy) => 
            enemy.y + enemy.type.size >= height &&
            Math.max(enemy.x, player.x - PLAYER_RADIUS) <= Math.min(enemy.x + enemy.type.size, player.x + PLAYER_RADIUS)
        )
        if (lost == true) {
            console.log(player);
            console.log(game_state);
            gameOver();
        }
    }

    function pointCollision() {
        const broken_ball = game_state.enemies.findIndex((enemy) => 
            (   enemy.y + enemy.type.size) >= (player.y - PLAYER_HEIGHT) &&
            player.x >= enemy.x && player.x <= enemy.x + enemy.type.size
        );
        if (broken_ball != -1) {
            console.log("Broke ball!!");
            let ball = game_state.enemies.splice(broken_ball, 1)[0];
            let left_x = ball.x - ball.type.size;
            let right_x = ball.x + ball.type.size;
            let next_size = Circles.small;
            switch (ball.type.size) {
                case SIZE_XSMALL:
                    next_size = Circles.gone;
                    break;
                case SIZE_SMALL:
                    next_size = Circles.xsmall;
                    break;
                case SIZE_MEDIUM:
                    next_size = Circles.small;
                    break;
                case SIZE_LARGE:
                    next_size = Circles.medium;
                    break;
            }
            if (next_size != Circles.gone) {
                game_state.enemies.push(
                    {   x : left_x,
                        y : ball.y,
                        type: next_size, 
                        velocity: {x: -1, y: 1,}
                    }
                )
                game_state.enemies.push(
                    {   x : right_x,
                        y : ball.y,
                        type: next_size, 
                        velocity: {x: 1, y: 1,}
                    }
                )
            }
        }
    }


    function resetScore() {
        game_state.score = 0;
        const score = document.getElementById('score');
        score.textContent = "SCORE: " + game_state.score;
    }

    function incrementScore() {
        game_state.score += 1;
        const score = document.getElementById('score');
        score.textContent = "SCORE: " + game_state.score;
    }


    function gameOver() {
        game_state.in_progress = false;
        game_state.score = 0;
        console.log(game_state);
        clearCanvas();
        context.font="25px ArcadeClassic";
        context.fillStyle="#000000";
        context.textAlign="center";
        //context.save();
        context.fillText("DAMN THOSE REPTOBONGAS", canvas.width/2, canvas.height/2);
        context.fillText("TRY AGAIN?  (PRESS SPACE)", canvas.width/2, canvas.height/2+ 20);
    }

    function updateEnemies() {
        for (const enemy of game_state.enemies) {
            if (enemy.velocity.y < 0) {
                if (enemy.y > 0) {
                    enemy.y += enemy.velocity.y;
                } else {
                    enemy.velocity.y = 1;
                }
            }
            else {
                if (enemy.y < height) {
                    enemy.y += enemy.velocity.y; 
                } else {
                    enemy.velocity.y = -1;
                }
            }
            if (enemy.velocity.x > 0) {
                if (enemy.x < width) {
                    enemy.x += enemy.velocity.x;
                } else {
                    enemy.velocity.x = -1;
                }
            }
            if (enemy.velocity.x < 0) {
                if (enemy.x > 0) {
                    enemy.x += enemy.velocity.x;
                } else {
                    enemy.velocity.x = 1;
                }
            }
        }
    }

    function tick(timestamp) {
        if (game_state.in_progress == false) {
            return;
        }
        ballCollision();
        pointCollision();
        clearCanvas();
        drawPlayer();
        updateEnemies();
        drawEnemies();
        requestAnimationFrame(tick);
    }
})