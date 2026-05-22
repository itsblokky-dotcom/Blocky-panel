const express = require("express")
const app = express()

app.use(express.urlencoded({ extended: true }))
app.use(express.json())

let state = {
  name: "",
  domain: "",
  status: "offline",
  logs: [],
  players: ["Steve", "Alex"],
  files: ["plugins/", "world/", "server.properties"]
}

function log(msg) {
  state.logs.push(`[LOG] ${msg}`)
  if (state.logs.length > 40) state.logs.shift()
}

function panelHTML() {
  return `
  <html>
  <head>
    <title>Blocky Control Panel</title>
    <style>
      body { margin:0; font-family:Arial; background:#0d0d10; color:white; }
      .wrap { display:flex; height:100vh; }

      .side {
        width:220px;
        background:#111;
        padding:15px;
      }

      .btn {
        width:100%;
        margin:5px 0;
        padding:10px;
        background:#1f1f1f;
        border:0;
        color:white;
        cursor:pointer;
        border-radius:8px;
      }

      .btn:hover { background:#2a2a2a; }

      .main { flex:1; padding:20px; overflow:auto; }

      .card {
        background:#16161d;
        padding:15px;
        border-radius:12px;
        margin-bottom:10px;
      }

      .green { color:#4ade80; }
      .red { color:#f87171; }

      input {
        padding:10px;
        margin:5px 0;
        width:100%;
        background:#111;
        border:1px solid #333;
        color:white;
        border-radius:8px;
      }

      .console {
        background:black;
        height:200px;
        overflow:auto;
        padding:10px;
        font-family:monospace;
      }

      .row { display:flex; gap:10px; }
      .row > div { flex:1; }
    </style>
  </head>

  <body>
  <div class="wrap">

    <div class="side">
      <h3>Blocky Panel</h3>

      <button class="btn" onclick="show('dashboard')">Dashboard</button>
      <button class="btn" onclick="show('console')">Console</button>
      <button class="btn" onclick="show('files')">File Manager</button>
      <button class="btn" onclick="show('players')">Players</button>

      <hr>

      <button class="btn" onclick="fetch('/start')">Start</button>
      <button class="btn" onclick="fetch('/stop')">Stop</button>
      <button class="btn" onclick="fetch('/restart')">Restart</button>
    </div>

    <div class="main">

      <div id="dashboard">
        <div class="card">
          <h2>${state.name || "No Server"}</h2>
          <p>Domain: play.${state.domain || "none"}.host</p>
          <p>Status: <b class="${state.status === "online" ? "green" : "red"}">${state.status}</b></p>
        </div>

        <div class="card">
          <form method="POST" action="/create">
            <input name="name" placeholder="Server Name" required />
            <input name="domain" placeholder="Domain" required />
            <button class="btn" type="submit">Create Server</button>
          </form>
        </div>
      </div>

      <div id="console" style="display:none;">
        <div class="card">
          <h3>Console</h3>
          <div class="console">
            ${state.logs.map(l => `<div>${l}</div>`).join("")}
          </div>
        </div>

        <div class="card">
          <input id="cmd" placeholder="Type command (fake console)" />
          <button class="btn" onclick="sendCmd()">Send</button>
        </div>
      </div>

      <div id="files" style="display:none;">
        <div class="card">
          <h3>File Manager</h3>
          ${state.files.map(f => `<div>📁 ${f}</div>`).join("")}
        </div>
      </div>

      <div id="players" style="display:none;">
        <div class="card">
          <h3>Players</h3>
          ${state.players.map(p => `
            <div>
              👤 ${p}
              <button onclick="fetch('/op?name=${p}')">OP</button>
              <button onclick="fetch('/ban?name=${p}')">Ban</button>
            </div>
          `).join("")}
        </div>
      </div>

    </div>
  </div>

  <script>
    function show(id){
      ["dashboard","console","files","players"].forEach(x=>{
        document.getElementById(x).style.display = x===id?"block":"none"
      })
    }

    function sendCmd(){
      const cmd = document.getElementById("cmd").value
      fetch("/cmd", {
        method:"POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({cmd})
      })
      document.getElementById("cmd").value=""
    }
  </script>

  </body>
  </html>
  `
}

app.get("/", (req,res)=>res.send(panelHTML()))

app.post("/create",(req,res)=>{
  state.name = req.body.name
  state.domain = req.body.domain
  log("Server created")
  res.redirect("/")
})

app.get("/start",(req,res)=>{
  state.status = "online"
  log("Server started")
  res.sendStatus(200)
})

app.get("/stop",(req,res)=>{
  state.status = "offline"
  log("Server stopped")
  res.sendStatus(200)
})

app.get("/restart",(req,res)=>{
  state.status = "restarting"
  log("Restarting...")
  setTimeout(()=>{
    state.status = "online"
    log("Restarted")
  },1000)
  res.sendStatus(200)
})

app.post("/cmd",(req,res)=>{
  log("CMD: " + req.body.cmd)
  res.sendStatus(200)
})

app.get("/op",(req,res)=>{
  log(req.query.name + " OPED")
  res.sendStatus(200)
})

app.get("/ban",(req,res)=>{
  state.players = state.players.filter(p=>p!==req.query.name)
  log(req.query.name + " banned")
  res.sendStatus(200)
})

app.listen(3000,()=>{
  console.log("Panel running http://localhost:3000")
})