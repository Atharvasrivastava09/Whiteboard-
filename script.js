let undostack=[];
let redostack=[];
const Max_History=50;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

// height and width of canvas
canvas.width = window.innerWidth * 0.8;
canvas.height = window.innerHeight * 0.9;

let drawing = false;

canvas.addEventListener("mousedown", () => {
    drawing = true;
});

canvas.addEventListener("mouseup", () => {
    drawing = false;
    ctx.beginPath(); 
    saveState();
});

canvas.addEventListener("mousemove", draw);

//canvas design
ctx.lineWidth = 5;
ctx.fillStyle = "white";
ctx.fillRect(0,0,canvas.width,canvas.height);
function setSize(size=5) {
    ctx.lineWidth = size;
}

//writing on canvas
function draw(e) {
    if (!drawing) return;

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(e.offsetX, e.offsetY);
}

//selecting and highliting the color
function setColor(color,element) {
    ctx.strokeStyle = color;
    document.querySelectorAll('.btn').forEach(btn=>{
        btn.classList.remove('active-tool')
    });
    element.classList.add('active-tool');
}

//clear button
function clearBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

//eraser
function eraser() {
    ctx.strokeStyle = "white";
}

//download image functionality
function saveImage() {
  canvas.toBlob((blob) => {
  const url = URL.createObjectURL(blob); // Create a temporary URL for the blob
  const link = document.createElement('a'); // Create a non display anchor tag to target the link
  link.href = url; // adding url in anchor tag
  link.download = 'my-image.png'; // seting the name of downloading image
  link.click(); // automatic click functionality to start the download
  URL.revokeObjectURL(url); // Free up memory after download starts
}, 'image/jpeg',1);//(function,format,quality)
}

//changing the mouse icon inside the canvas
canvas.addEventListener("mousemove", function(e) {
    canvas.style.cursor = `crosshair`;
});

//change dark and light theme
function setBackground(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0,0,canvas.width,canvas.height);
}

//function to save the current state of the canvas in a binary format
function saveState(){
    canvas.toBlob((blob)=>{
        undostack.push(blob);
        if(undostack.length>Max_History)//checking for not more than 50 history entries
            undostack.shift();//removes the oldest one
        redostack=[];//clear redostack 
    });
}

//undo function
function undo(){
    if(undostack.length<=1)
        return;

    let current=undostack.pop();
    redostack.push(current);

    let prev=undostack[undostack.length-1]
    restoreState(prev);
}

//redo function
function redo(){
    if(redostack.length === 0) return;

    let state=redostack.pop();
    undostack.push(state);
    restoreState(state);
}

function restoreState(blob){
    let img = new Image();
    let url = URL.createObjectURL(blob);

    img.onload = ()=>{
        ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0);
        URL.revokeObjectURL(url)
    };

    img.src = url;
}

window.onload = () => {
    saveState();
};