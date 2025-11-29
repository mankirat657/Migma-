//globalVariables
let maximize_btn = document.querySelector(".maximize-btn");
let sidebar = document.querySelector("#sidebar");
let isDragging = false;
//sidebar functionality
maximize_btn.addEventListener("mousedown", (e) => {
  isDragging = true;
  widthChange();
});
function widthChange() {
  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    if (e.clientX > 450) {
    } else if (e.clientX < 220) {
    } else {
      sidebar.style.width = e.clientX + "px";
    }
  });
  document.addEventListener("mouseup", (e) => {
    isDragging = false;
  });
}
//tooltip acroos all element on hover
const tooltipcontainers = document.querySelectorAll("[data-tool-tip]");
const toolTip = document.querySelector(".tooltip");

function displayToolTip(e, item) {
  const content = item.dataset.toolTip;
  toolTip.innerHTML = content;
  toolTip.style.opacity = 1;

  // Adding small offset to keep the tooltip below the item on which tooltip is hovering
  const offset = 12;
  toolTip.style.top = e.clientY + offset + "px";
  toolTip.style.left = e.clientX + offset + "px";
}

tooltipcontainers.forEach((item) => {
  item.addEventListener("mousemove", (e) => {
    displayToolTip(e, item);
  });

  item.addEventListener("mouseenter", () => {
    toolTip.style.opacity = 1;
  });

  item.addEventListener("mouseleave", () => {
    toolTip.style.opacity = 0;
  });
});
//unique id
const uniqueId = () =>
  Date.now().toString(36) + Math.random().toString(36).substring(2);

const canvasboard = document.querySelector(".canvasboard");
//let bodyclicks
let body = document.querySelector("body");
let shapeTool = document.querySelector(".shapeTools");
let CursorTool = document.querySelector(".cursorTools");
// STATE
let rectangleDraw = false;
let isDrawing = false;
let rect = null;
let startX = 0;
let startY = 0;
let move = false;
let isDrag = false;
let handles = [
  { top: "-7%", right: "-7%" }, // top-right
  { top: "-7%", left: "-7%" }, // top-left
  { bottom: "-7%", left: "-7%" }, // bottom-left
  { bottom: "-7%", right: "-7%" }, // bottom-right
];

// Load rectangles from localStorage
let rectangles = JSON.parse(localStorage.getItem("rectangles")) || [];

// UI buttons
let rectangleshape = document.querySelector("#rectangleshape");
let moveTool = document.querySelector("#moveTool");

//  TOOL ACTIVATION

// Draw tool active
rectangleshape.addEventListener("click", () => {
  rectangleDraw = true;
  shapeTool.style.backgroundColor = "#3f3f3f";
  shapeTool.style.borderRadius = "6px";
  document.body.style.cursor = "crosshair";
  CursorTool.style.backgroundColor = "transparent";
  CursorTool.style.borderRadius = "0";
  rectangleMaker();
  canvasboard.style.cursor =
    "url('https://img.icons8.com/?size=20&id=6SzbG0QDXsbf&format=png&color=ffffff') 0 0, auto";
});

// Move tool active
moveTool.addEventListener("click", () => {
  move = true;
  rectangleDraw = false;
  document.body.style.cursor = "auto";
  CursorTool.style.backgroundColor = "#3f3f3f";
  CursorTool.style.borderRadius = "6px";
  shapeTool.style.backgroundColor = "transparent";
  shapeTool.style.borderRadius = "0";
  canvasboard.style.cursor =
    "url('https://img.icons8.com/?size=20&id=6KXtvOyWfBAs&format=png&color=ffffff') 0 0, auto";
  rectangleSelectRemover();
});

// Initial render (from storage)
displayRectangle(rectangles);

// DRAWING FUNCTIONS

// Start drawing
function rectanglestart(e) {
  if (!rectangleDraw) return;

  const coord = canvasboard.getBoundingClientRect();
  isDrawing = true;

  startX = e.clientX - coord.left;
  startY = e.clientY - coord.top;

  rect = document.createElement("div");
  rect.classList.add("rectangle");
  rect.style.left = startX + "px";
  rect.style.top = startY + "px";
  rect.style.border = "2px solid #0c8ce9";

  handles.forEach((pos) => {
    let h = document.createElement("div");
    h.classList.add("smallrect");
    Object.assign(h.style, pos);
    rect.appendChild(h);
  });

  canvasboard.appendChild(rect);
}

// While mouse moves
function rectangleMove(e) {
  if (!isDrawing || !rectangleDraw) return;

  const coord = canvasboard.getBoundingClientRect();
  let currentX = e.clientX - coord.left;
  let currentY = e.clientY - coord.top;

  rect.style.width = currentX - startX + "px";
  rect.style.height = currentY - startY + "px";
}

// On mouse release
function rectangleFinalize(e) {
  if (!isDrawing || !rectangleDraw) return;

  const coord = canvasboard.getBoundingClientRect();
  isDrawing = false;

  let currentX = e.clientX - coord.left;
  let currentY = e.clientY - coord.top;

  let shape = {
    id: uniqueId(),
    startX,
    startY,
    currentX,
    currentY,
  };

  rectangles.push(shape);
  localStorage.setItem("rectangles", JSON.stringify(rectangles));

  document.body.style.cursor = "auto";
  moveTool = true;
  CursorTool.style.backgroundColor = "#3f3f3f";
  CursorTool.style.borderRadius = "6px";
  shapeTool.style.backgroundColor = "transparent";
  shapeTool.style.borderRadius = "none";
  canvasboard.style.cursor =
    "url('https://img.icons8.com/?size=20&id=6KXtvOyWfBAs&format=png&color=ffffff') 0 0, auto";
  displayRectangle(rectangles);
  rectangleSelectRemover();
}

// ACTIVATE / REMOVE EVENT LISTENERS

function rectangleMaker() {
  canvasboard.addEventListener("mousedown", rectanglestart);
  canvasboard.addEventListener("mousemove", rectangleMove);
  canvasboard.addEventListener("mouseup", rectangleFinalize);
}

function rectangleSelectRemover() {
  canvasboard.removeEventListener("mousedown", rectanglestart);
  canvasboard.removeEventListener("mousemove", rectangleMove);
  canvasboard.removeEventListener("mouseup", rectangleFinalize);
}

// DISPLAY RECTANGLES

function displayRectangle(rectangles) {
  canvasboard.innerHTML = ""; // clear screen

  rectangles.forEach((item) => {
    let drawRect = document.createElement("div");
    drawRect.classList.add("rectangle");
    drawRect.id = item.id;
    // Applying size + position
    drawRect.style.left = item.startX + "px";
    drawRect.style.top = item.startY + "px";
    drawRect.style.width = item.currentX - item.startX + "px";
    drawRect.style.height = item.currentY - item.startY + "px";
    canvasboard.appendChild(drawRect);
  });
}
//select and move functionality of rectangle
let rectall = document.querySelectorAll(".rectangle");
let offsetX = 0;
let offsetY = 0;
rectall.forEach((item) => {
  item.addEventListener("click", () => {
    selectAndMove(item);
    item.style.zIndex = "10000";
  });
});
selectAndMove(rectall);
function selectAndMove(item) {
  document.querySelectorAll(".smallrect").forEach((h) => h.remove());

  item.addEventListener("mousedown", (e) => {
    let rect = item.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    handles.forEach((pos) => {
      let h = document.createElement("div");
      h.classList.add("smallrect");
      Object.assign(h.style, pos);
      item.appendChild(h);
    });
    isDrag = true;
    e.stopPropagation();
  });
  item.addEventListener("mousemove", (e) => {
    if (!isDrag) return;
    let coord = canvasboard.getBoundingClientRect();
    item.style.left = e.clientX - coord.left - offsetX + "px";
    item.style.top = e.clientY - coord.top - offsetY + "px";
  });
  item.addEventListener("mouseup", (e) => {
    isDrag = false;
  });
  item.addEventListener("mouseleave", () => {
    isDrag = false;
  });
}
