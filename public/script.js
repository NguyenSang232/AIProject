const canvas=document.getElementById("map")
const ctx=canvas.getContext("2d")

const grid=20
const size=30

let start=[0,0]
let goal=[19,19]

let walls=[]
let parent={}

function draw(){

ctx.clearRect(0,0,canvas.width,canvas.height)

for(let r=0;r<grid;r++){
for(let c=0;c<grid;c++){

ctx.strokeStyle="#ddd"
ctx.strokeRect(c*size,r*size,size,size)

}
}

for(let w of walls){

ctx.fillStyle="black"
ctx.fillRect(w[1]*size,w[0]*size,size,size)

}

ctx.fillStyle="green"
ctx.fillRect(start[1]*size,start[0]*size,size,size)

ctx.fillStyle="red"
ctx.fillRect(goal[1]*size,goal[0]*size,size,size)

}

canvas.addEventListener("click",(e)=>{

let rect=canvas.getBoundingClientRect()

let x=Math.floor((e.clientX-rect.left)/size)
let y=Math.floor((e.clientY-rect.top)/size)

let tool=document.getElementById("tool").value

if(tool=="wall") walls.push([y,x])

if(tool=="erase"){
walls=walls.filter(w=>!(w[0]==y && w[1]==x))
}

if(tool=="start") start=[y,x]

if(tool=="goal") goal=[y,x]

draw()

})

function heuristic(a,b){
return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
}

function neighbors(node){

let dirs=[[1,0],[-1,0],[0,1],[0,-1]]

let list=[]

for(let d of dirs){

let r=node[0]+d[0]
let c=node[1]+d[1]

if(r>=0 && c>=0 && r<grid && c<grid){

let blocked=false

for(let w of walls){
if(w[0]==r && w[1]==c) blocked=true
}

if(!blocked) list.push([r,c])

}

}

return list
}

function reconstructPath(){

let path=[]
let cur=goal.toString()

while(parent[cur]){

let node=cur.split(",").map(Number)
path.push(node)

cur=parent[cur]

}

return path
}

function bfs(){

let queue=[start]
let visited=new Set()

parent={}

let steps=[]

visited.add(start.toString())

while(queue.length){

let node=queue.shift()

steps.push(node)

if(node.toString()==goal.toString()) break

for(let n of neighbors(node)){

if(!visited.has(n.toString())){

visited.add(n.toString())
parent[n.toString()]=node.toString()

queue.push(n)

}

}

}

return steps
}

function dfs(){

let stack=[start]
let visited=new Set()

parent={}

let steps=[]

while(stack.length){

let node=stack.pop()

if(visited.has(node.toString())) continue

visited.add(node.toString())

steps.push(node)

if(node.toString()==goal.toString()) break

for(let n of neighbors(node)){
parent[n.toString()]=node.toString()
stack.push(n)
}

}

return steps
}

function astar(){

let open=[start]

parent={}

let g={}
g[start]=0

let steps=[]

while(open.length){

open.sort((a,b)=>
(g[a]+heuristic(a,goal))-(g[b]+heuristic(b,goal))
)

let node=open.shift()

steps.push(node)

if(node.toString()==goal.toString()) break

for(let n of neighbors(node)){

let newCost=(g[node]||0)+1

if(!g[n] || newCost<g[n]){

g[n]=newCost
parent[n.toString()]=node.toString()

open.push(n)

}

}

}

return steps
}

function beam(){

let width=parseInt(document.getElementById("beamWidth").value)

let frontier=[start]
let visited=new Set()

parent={}

let steps=[]

while(frontier.length){

let candidates=[]

for(let node of frontier){

for(let n of neighbors(node)){

if(!visited.has(n.toString())){

parent[n.toString()]=node.toString()
candidates.push(n)

}

}

}

candidates.sort((a,b)=>heuristic(a,goal)-heuristic(b,goal))

let beam=candidates.slice(0,width)

steps=steps.concat(beam)

for(let n of beam){
visited.add(n.toString())
}

frontier=beam

for(let n of beam){
if(n.toString()==goal.toString()) return steps
}

}

return steps
}

function animate(steps){

let step=0

let interval=setInterval(()=>{

if(step>=steps.length){

clearInterval(interval)

let path=reconstructPath()

for(let p of path){

ctx.fillStyle="orange"
ctx.fillRect(p[1]*size,p[0]*size,size,size)

}

return
}

draw()

for(let i=0;i<=step;i++){

let node=steps[i]

ctx.fillStyle="#3b82f6"

ctx.fillRect(
node[1]*size,
node[0]*size,
size,
size
)

}

step++

},80)

}

function run(){

draw()

let algo=document.getElementById("algorithm").value

let steps=[]

if(algo=="beam") steps=beam()
if(algo=="bfs") steps=bfs()
if(algo=="dfs") steps=dfs()
if(algo=="astar") steps=astar()

animate(steps)

}

function clearMap(){

walls=[]
draw()

}

draw()