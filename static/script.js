// ======================================
// CYBERPUNK PARTICLES
// ======================================

tsParticles.load("particles-js", {

    particles:{

        number:{
            value:80
        },

        color:{
            value:"#00e5ff"
        },

        links:{
            enable:true,
            color:"#00e5ff"
        },

        move:{
            enable:true
        }
    }
});


// ======================================
// SOUND EFFECTS
// ======================================

const waterSound =
new Audio('/static/sounds/water.mp3');

const tileSound =
new Audio('/static/sounds/tile.mp3');

const successSound =
new Audio('/static/sounds/success.mp3');


// ======================================
// STEP EXPLANATION
// ======================================

function addStep(text){

    let div =
    document.createElement("div");

    div.innerText = text;

    document.getElementById("steps")
    .appendChild(div);
}


// ======================================
// SEARCH TREE
// ======================================

async function drawSearchTree(path){

    const tree =
    document.getElementById("tree");

    tree.innerHTML = "";

    for(let i=0;i<path.length;i++){

        let node =
        document.createElement("div");

        node.className = "node-box";

        node.innerText =
        `(${path[i][0]}, ${path[i][1]})`;

        tree.appendChild(node);

        node.animate(

            [
                {
                    transform:'scale(0)',
                    opacity:0
                },

                {
                    transform:'scale(1)',
                    opacity:1
                }
            ],

            {
                duration:500
            }
        );

        await new Promise(
            r=>setTimeout(r,700)
        );
    }
}


// ======================================
// GRAPH VISUALIZATION
// ======================================

async function drawGraph(path,name){

    const container =
    document.getElementById("graph");

    container.innerHTML = "";

    const cy = cytoscape({

        container: container,

        style:[

            {
                selector:'node',

                style:{

                    'background-color':'#0072ff',

                    'label':'data(label)',

                    'color':'white',

                    'text-valign':'center',

                    'font-size':'18px',

                    'width':'60px',

                    'height':'60px'
                }
            },

            {
                selector:'edge',

                style:{

                    'line-color':'#00e5ff',

                    'target-arrow-color':'#00e5ff',

                    'target-arrow-shape':'triangle',

                    'curve-style':'bezier',

                    'width':4
                }
            }

        ]
    });

    let prev = null;

    for(let i=0;i<path.length;i++){

        let state = path[i];

        let id =
        `${state[0]}_${state[1]}`;

        cy.add({

            group:'nodes',

            data:{
                id:id,
                label:`(${state[0]},${state[1]})`
            }
        });

        if(prev){

            cy.add({

                group:'edges',

                data:{
                    id:prev+id,
                    source:prev,
                    target:id
                }
            });
        }

        prev = id;
    }

    cy.layout({

        name:'breadthfirst',

        directed:true,

        padding:30

    }).run();

    for(let i=0;i<path.length;i++){

        let state = path[i];

        let id =
        `${state[0]}_${state[1]}`;

        cy.$(`#${id}`)
        .animate({

            style:{
                'background-color':'#00ff88',
                'width':'80px',
                'height':'80px'
            }

        },{
            duration:800
        });

        await new Promise(
            r=>setTimeout(r,900)
        );
    }

    let final =
    path[path.length-1];

    let finalId =
    `${final[0]}_${final[1]}`;

    cy.$(`#${finalId}`)
    .style(
        'background-color',
        '#ff0055'
    );
}


// ======================================
// BFS / DFS
// ======================================

async function runAlgo(route,name){

    document.getElementById("thinking")
    .style.display = "block";

    let jug1 =
    document.getElementById("jug1").value;

    let jug2 =
    document.getElementById("jug2").value;

    let goal =
    document.getElementById("goal").value;

    const response = await fetch(

        `${route}?jug1=${jug1}&jug2=${jug2}&goal=${goal}`
    );

    const data = await response.json();

    document.getElementById("thinking")
    .style.display = "none";

    document.getElementById("algo")
    .innerText = name;

    document.getElementById("expanded")
    .innerText = data.expanded;

    document.getElementById("time")
    .innerText = data.time + " sec";

    document.getElementById("cost")
    .innerText = data.cost;

    animateJugs(
        data.path,
        jug1,
        jug2
    );

    drawSearchTree(data.explored);

    drawGraph(data.explored,name);

    drawChart(
        data.expanded,
        data.time,
        data.cost
    );

    successSound.play();
}


// ======================================
// WATER JUG ANIMATION
// ======================================

async function animateJugs(path,cap1,cap2){

    document.getElementById("steps")
    .innerHTML = "";

    for(let i=0;i<path.length;i++){

        let x = path[i][0];

        let y = path[i][1];

        let jug4 =
        document.getElementById("jug4-fill");

        let jug3 =
        document.getElementById("jug3-fill");

        let fill4 = (x/cap1)*100;

        let fill3 = (y/cap2)*100;

        jug4.style.setProperty(
            '--fill-height',
            fill4 + '%'
        );

        jug3.style.setProperty(
            '--fill-height',
            fill3 + '%'
        );

        jug4.style.transform =
        "scale(1.05)";

        jug3.style.transform =
        "scale(1.05)";

        setTimeout(()=>{

            jug4.style.transform =
            "scale(1)";

            jug3.style.transform =
            "scale(1)";

        },400);

        document.getElementById("jug-state")
        .innerHTML =
        `💧 Current State : (${x}, ${y})`;

        addStep(
        `Step ${i+1}: AI moved to state (${x}, ${y})`
        );

        waterSound.play();

        await new Promise(
            r=>setTimeout(r,1500)
        );
    }
}


// ======================================
// SHUFFLE PUZZLE
// ======================================

function shufflePuzzle(){

    let nums =
    [0,1,2,3,4,5,6,7,8];

    nums.sort(
        ()=>Math.random()-0.5
    );

    for(let i=0;i<9;i++){

        document.getElementById("p"+i)
        .value = nums[i];
    }
}


// ======================================
// RUN PUZZLE
// ======================================

async function runPuzzle(){

    document.getElementById("thinking")
    .style.display = "block";

    let values = [];

    for(let i=0;i<9;i++){

        let val =
        parseInt(
            document.getElementById("p"+i).value
        );

        values.push(val);
    }

    let unique =
    [...new Set(values)];

    if(unique.length !== 9){

        alert(
        "Numbers must be unique from 0 to 8"
        );

        return;
    }

    let query = "";

    for(let i=0;i<9;i++){

        query +=
        `p${i}=${values[i]}&`;
    }

    const response =
    await fetch(`/puzzle?${query}`);

    const data =
    await response.json();

    document.getElementById("thinking")
    .style.display = "none";

    if(data.error){

        alert(data.error);

        return;
    }

    document.getElementById("algo")
    .innerText = "A* Search";

    document.getElementById("expanded")
    .innerText = data.expanded;

    document.getElementById("time")
    .innerText = data.time + " sec";

    document.getElementById("cost")
    .innerText = data.cost;

    animatePuzzle(data.path);

    drawChart(
        data.expanded,
        data.time,
        data.cost
    );

    successSound.play();
}


// ======================================
// PUZZLE ANIMATION
// ======================================

async function animatePuzzle(path){

    const board =
    document.getElementById("board");

    document.getElementById("steps")
    .innerHTML = "";

    board.style.position = "relative";

    for(let p=0;p<path.length;p++){

        let state = path[p];

        addStep(
        `Step ${p+1}: AI explored a new puzzle state`
        );

        board.innerHTML = "";

        for(let i=0;i<3;i++){

            for(let j=0;j<3;j++){

                let value = state[i][j];

                let tile =
                document.createElement("div");

                if(value === 0){

                    tile.className =
                    "tile empty";
                }
                else{

                    tile.className =
                    "tile";

                    tile.innerText =
                    value;
                }

                // CLASSIC SLIDING POSITION

                tile.style.position =
                "absolute";

                tile.style.left =
                (j * 110) + "px";

                tile.style.top =
                (i * 110) + "px";

                tile.style.transition =
                "0.5s ease";

                tile.style.display =
                "flex";

                tile.style.justifyContent =
                "center";

                tile.style.alignItems =
                "center";

                board.appendChild(tile);

                if(value !== 0){

                    tile.animate(

                    [
                        {
                            transform:'translateX(0px) translateY(0px)'
                        },
                        {
                            transform:'translateX(5px) translateY(5px)'
                        },
                        {
                            transform:'translateX(0px) translateY(0px)'
                        }
                    ],

                    {
                        duration:400
                    });

                    tileSound.play();
                }
            }
        }

        await new Promise(
            r=>setTimeout(r,800)
        );
    }
}

// ======================================
// CHART
// ======================================

let chartInstance = null;

function drawChart(nodes,time,cost){

    const ctx =
    document.getElementById("chart");

    // DESTROY OLD CHART

    if(chartInstance){

        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {

        type:'bar',

        data:{

            labels:[

                'Expanded Nodes',
                'Execution Time',
                'Path Cost'
            ],

            datasets:[{

                label:'AI Statistics',

                data:[

                    nodes,
                    parseFloat(time),
                    cost
                ],

                backgroundColor:[

                    '#00e5ff',
                    '#00ff88',
                    '#ff0055'
                ],

                borderRadius:12,

                borderWidth:2
            }]
        },

        options:{

            responsive:true,

            plugins:{

                legend:{

                    labels:{

                        color:'white',

                        font:{
                            size:18
                        }
                    }
                }
            },

            scales:{

                y:{

                    beginAtZero:true,

                    ticks:{

                        color:'white',

                        stepSize:1,

                        font:{
                            size:16
                        }
                    },

                    grid:{

                        color:'rgba(255,255,255,0.1)'
                    },

                    title:{

                        display:true,

                        text:'Values',

                        color:'#00e5ff',

                        font:{
                            size:18
                        }
                    }
                },

                x:{

                    ticks:{

                        color:'white',

                        font:{
                            size:16
                        }
                    },

                    grid:{

                        color:'rgba(255,255,255,0.05)'
                    }
                }
            }
        }
    });
}