// Configuration
const treeConfigs = [
    { name: "width", min: 0.1, max: 0.9,default: 0.5 ,label: "Width",type:"slider"},
    { name: "height", min: 0.44, max: 0.9,default: 0.65,label: "Height",type:"slider"},
    { name: "isSymmetrical", default: true ,label: "Symmetry",type:"checker"},
    { name: "branchDensity", min: 0.1, max: 0.03, default:0.5 ,label: "Branch Density",type:"slider"},
    { name: "branchUniformity", min: 0, max: 1,default:0 ,label: "Irregularity",type:"slider"},
    { name: "branchBent", min: 0, max: 23,default: 0,label: "Unevenness",type:"slider"},
    { name: "branchAngle", min: -60, max: 60,default:0.4 ,label: "Branch Inclination",type:"slider"},
    { name: "treeUniformity", min: 0.0, max: 1.0,default:0,label: "Tree Uniformity" ,type:"slider"},
    { name: "isTrunk", default: false ,label: "Visible Trunk",type:"checker"},
    { name: "trunkHeight", min: 0.0, max: 0.5,default:0.4 ,label: "Trunk Height",type:"slider"}
   ];
   const decorationConfigs = [
    { name: "isStar", default: false ,label: "Christmas Star",type:"checker"},
    { name: "ballDensity", min: 0.0, max: 1.0,default: 0.5,label: "Ball Density" ,type:"slider"},
    { name: "ballSize", min: 0.1, max: 2.0,default:0.3,label: "Ball Size" ,type:"slider"},
    { name: "ballDistribution", min: 0.0, max: 1.0,default:0.64,label: "Ball Distribution" ,type:"slider"},
    { name: "ballVariation", min: 0.0, max: 1.0,default:0.5,label: "Ball Size Variability" ,type:"slider"}
   ];
   
const steps = 9; // Number of steps for each slider
let jobId = new Date().getTime();

let isSymmetrical = false;
let branches = {};
let topo = 0;
let bot = 0;

const serverIp = "127.0.0.1:4000"

function createSlider(config, index,updateFunction) {
    console.log(config.name);
    const container = document.createElement('div');

    if(config.type == "slider"){
        container.className = 'slider-container';
    
        // Calculate step size
        const range = config.max - config.min;
        const stepSize = range / (steps - 1);
        
        const html = `
            <label class="slider-label">${config.label}</label>
            <input type="range" 
                   id="${config.name}Slider"
                   min="0"
                   max="${steps - 1}"
                   step="1"
                   value="${steps*config.default}"
                   oninput="updateSliderValue${updateFunction}(this, '${config.name}Value', ${config.min}, ${config.max})">
            <!--span id="${config.name}Value" class="slider-value">${((config.max + config.min) / 2).toFixed(2)}</span-->
        `;
        container.innerHTML = html;
    }else if(config.type == "checker"){
        container.className = 'checker-container';
        const html = `
        <label>
                <input type="checkbox" id="${config.name}Checker" onchange="updateCheckerValue${updateFunction}(this, '${config.name}Value')">${config.label}
        </label>
        `
        container.innerHTML = html;
    }
    
    return container;
}
function updateSliderValueTree(slider, valueId, min, max) {
    updateSliderValue(slider, valueId, min, max);
    sendRequest();
}

function updateSliderValueDecoration(slider, valueId, min, max) {
    updateSliderValue(slider, valueId, min, max);
    sendRequestDecoration();
}

function updateSliderValue(slider, valueId, min, max) {
    const range = max - min;
    const value = min + (slider.value * (range / (steps - 1)));
    //document.getElementById(valueId).textContent = value.toFixed(2);
}

function getSliderValue(name,settings) {
    const config = settings.find(c => c.name === name);
    if (!config) return null;
    
    const slider = document.getElementById(`${name}Slider`);
    const value = parseInt(slider.value);
    const range = config.max - config.min;
    return config.min + (value * (range / (steps - 1)));
}

function resetSliderValue(name,settings) {
    const config = settings.find(c => c.name === name);
    if (!config) return null;
    const slider = document.getElementById(`${name}Slider`);
    slider.value = config.default*steps;
}

function getCheckerValue(name,settings) {
    const config = settings.find(c => c.name === name);
    if (!config) return null;
    
    const checker = document.getElementById(`${name}Checker`);
    return checker.checked;
}

function updateCheckerValueTree(checker,valueId) {
    sendRequest();
}

function updateCheckerValueDecoration(checker,valueId) {
    sendRequestDecoration();
}


// Function to create new SVG element
function reloadTree() {
    const container = document.getElementById('tree');
    container.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'preview-image';
    img.classList.add('white');
    img.src = `http://${serverIp}/christmasCards/${jobId}_0_tree.svg#${new Date().getTime()}`;
    container.appendChild(img);
}

function reloadDecoration() {
    const container = document.getElementById('decoration');
    container.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'preview-image';
    img.classList.add('gold');
    img.src = `http://${serverIp}/christmasCards/${jobId}_1_decoration.svg#${new Date().getTime()}`;
    container.appendChild(img);
}

function toDecoration(){
    document.getElementById('controlsTree').classList.add("hidden");
    document.getElementById('controlsDecoration').classList.remove("hidden");
    document.getElementById('decoration').classList.remove("hidden");
    sendRequestDecoration();
}

function back(){
    document.getElementById('controlsTree').classList.remove("hidden");
    document.getElementById('controlsDecoration').classList.add("hidden");
    document.getElementById('decoration').classList.add("hidden");
    sendRequestDecoration();
}

async function print(){
    let requestData = {

    };
    requestData.jobId = jobId;

    try {
        const response = await fetch(`http://${serverIp}/card/exportTree`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (response.ok) {
            await new Promise(resolve => setTimeout(resolve, 200));
            const data = await response.json();
            //let textContent = JSON.stringify(data, null, 2);
            //console.log(textContent);
            //reloadDecoration();
        } else {
            console.error('Request failed:', response.status);
        }
    } catch (error) {
        console.error('Error:', error);
    }

    jobId =  new Date().getTime();
    //sendRequest(true);
    //sendRequestDecoration(true);
    treeConfigs.forEach(config => {
        if(config.type == "slider"){
            resetSliderValue(config.name,treeConfigs);
        }
    });

    decorationConfigs.forEach(config => {
        if(config.type == "slider"){
            resetSliderValue(config.name,treeConfigs);
        }
    });



    //sendRequest();
    //sendRequestDecoration();

   
   document.getElementById('controlsTree').classList.remove("hidden");
    document.getElementById('controlsDecoration').classList.add("hidden");
    document.getElementById('decoration').classList.add("hidden");

    
}

async function sendRequest(isPrint = false) {
    let requestData = {

     };
    // Add all slider values to requestData
    treeConfigs.forEach(config => {
        if(config.type == "slider"){
            requestData[config.name] = getSliderValue(config.name,treeConfigs);
        }
        else if (config.type == "checker"){
            requestData[config.name] = getCheckerValue(config.name,treeConfigs);
        }
    });

    
    requestData.jobId = jobId;
    requestData.isPrint = isPrint;
    requestData.isDataspaces = true;


    try {
        const response = await fetch(`http://${serverIp}/card/tree`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (response.ok) {
            await new Promise(resolve => setTimeout(resolve, 200));
            const data = await response.json();
            branches = JSON.stringify(data.branches,null,2);
            topo = data.top;
            bot = data.bottom;
            //let textContent = JSON.stringify(data, null, 2);
            //console.log(textContent);
            reloadTree();
        } else {
            console.error('Request failed:', response.status);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

async function sendRequestDecoration(isPrint = false) {
    let requestData = {

     };
    // Add all slider values to requestData
    treeConfigs.forEach(config => {
        if(config.type == "slider"){
            requestData[config.name] = getSliderValue(config.name,treeConfigs);
        }
        else if (config.type == "checker"){
            requestData[config.name] = getCheckerValue(config.name,treeConfigs);
        }
    });
    decorationConfigs.forEach(config => {
        if(config.type == "slider"){
            requestData[config.name] = getSliderValue(config.name,decorationConfigs);
        }
        else if (config.type == "checker"){
            requestData[config.name] = getCheckerValue(config.name,decorationConfigs);
        }
    });
    requestData.branches = branches;
    requestData.jobId = jobId;
    requestData.top = topo;
    requestData.bottom = bot;
    requestData.isPrint = isPrint;

    try {
        const response = await fetch(`http://${serverIp}/card/decoration`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        });

        if (response.ok) {
            await new Promise(resolve => setTimeout(resolve, 200));
            const data = await response.json();
            let textContent = JSON.stringify(data, null, 2);
            console.log(textContent);
            reloadDecoration();
        } else {
            console.error('Request failed:', response.status);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Initialize sliders
const controlsTree = document.getElementById('controlsTree');
const button = controlsTree.querySelector('button');
treeConfigs.forEach((config, index) => {
    controlsTree.insertBefore(createSlider(config, index,"Tree"), button);
});

const controlsDecoration = document.getElementById('controlsDecoration');
const buttonD = controlsDecoration.querySelector('button');
decorationConfigs.forEach((config, index) => {
    controlsDecoration.insertBefore(createSlider(config, index,"Decoration"), buttonD);
});

// Load initial SVG
reloadTree();