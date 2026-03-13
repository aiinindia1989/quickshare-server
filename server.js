const express = require("express")
const multer = require("multer")
const cors = require("cors")
const http = require("http")
const { Server } = require("socket.io")

const app = express()
const server = http.createServer(app)

const io = new Server(server,{
cors:{origin:"*"}
})

app.use(cors())
app.use(express.json())

const storage = multer.diskStorage({
destination:"uploads/",
filename:(req,file,cb)=>{
cb(null,Date.now()+"-"+file.originalname)
}
})

const upload = multer({storage})

let files = {}

app.get("/",(req,res)=>{
res.send("QuickShare Server Running 🚀")
})

app.post("/upload",upload.single("file"),(req,res)=>{

const code=Math.floor(100000+Math.random()*900000)

files[code]=req.file.filename

res.json({code:code})

})

app.get("/download/:code",(req,res)=>{

const file=files[req.params.code]

if(!file){
return res.status(404).send("Invalid code")
}

res.download("uploads/"+file)

})

/* WebRTC signaling */

io.on("connection",(socket)=>{

socket.on("join",(room)=>{
socket.join(room)
})

socket.on("signal",(data)=>{
socket.to(data.room).emit("signal",data.signal)
})

})

server.listen(3000,()=>{
console.log("Server running")
})