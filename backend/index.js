require('dotenv').config({path:'.env'})
const cors = require('cors')
const express = require('express')
const path = require('path')
const fileUp = require('express-fileupload')
const app = express()

app.use(cors({
    // เว็บที่อนุญาตให้เรียก API (ตั้งใน CORS_ORIGIN, หลายค่าคั่นด้วย ,)
    origin:(process.env.CORS_ORIGIN || "http://localhost:3000").split(","),
    credentials:true
}))
app.use(express.json())
app.use(fileUp())
app.use('/uploads',express.static(path.join(__dirname,'./uploads')))

// ให้ GitLab CI เช็คว่า backend ทำงานแล้ว (ดู .gitlab-ci.yml)
app.get('/health',(req,res)=> res.json({status:"ok"}))

//----------------------------------------------------------global-api-----------------------------------------------------------------------------\\

const auth = require('./routes/auth')
app.use('/api/auth',auth)

const profile = require('./routes/profile')
app.use('/api/profile',profile)

const docnoe = require('./routes/docnoe')
app.use('/api/docnoe',docnoe)

const dash = require('./routes/dash')
app.use('/api/dash',dash)
//----------------------------------------------------------Staff-api-----------------------------------------------------------------------------\\
const member = require('./routes/Staff/member')
app.use('/api/Staff/member',member)

const topic = require('./routes/Staff/topic')
app.use('/api/Staff/topic',topic)

const indicate = require('./routes/Staff/indicate')
app.use('/api/Staff/indicate',indicate)

const system = require('./routes/Staff/system')
app.use('/api/Staff/system',system)

const eva = require('./routes/Staff/eva')
app.use('/api/Staff/eva',eva)

const commit = require('./routes/Staff/commit')
app.use('/api/Staff/commit',commit)

const score_member2 = require('./routes/Staff/score_member')
app.use('/api/Staff/score_member',score_member2)

const score_commit2 = require('./routes/Staff/score_commit')
app.use('/api/Staff/score_commit',score_commit2)

const status = require('./routes/Staff/status')
app.use('/api/Staff/status',status)

const doc = require('./routes/Staff/doc')
app.use('/api/Staff/doc',doc)

const backup = require('./routes/Staff/backup')
app.use('/api/Staff/backup',backup)
//----------------------------------------------------------Eva-api-----------------------------------------------------------------------------\\

const selfeva = require('./routes/Eva/selfeva')
app.use('/api/Eva/selfeva',selfeva)

const score_member = require('./routes/Eva/score_member')
app.use('/api/Eva/score_member',score_member)

const score_commit = require('./routes/Eva/score_commit')
app.use('/api/Eva/score_commit',score_commit)

const edit = require('./routes/Eva/edit')
app.use('/api/Eva/edit',edit)

const table = require('./routes/Eva/table')
app.use('/api/Eva/table',table)

//----------------------------------------------------------Commit-api-----------------------------------------------------------------------------\\
const show = require('./routes/Commit/show')
app.use('/api/Commit/show',show)

const save = require('./routes/Commit/save')
app.use('/api/Commit/save',save)

const score_member3 = require('./routes/Commit/score_member3')
app.use('/api/Commit/score_member3',score_member3)

const score_commit3 = require('./routes/Commit/score_commit3')
app.use('/api/Commit/score_commit3',score_commit3)

const check = require('./routes/Commit/check')
app.use('/api/Commit/check',check)

const signature = require('./routes/Commit/signature')
app.use('/api/Commit/signature',signature)

app.use((req,res)=> res.status(404).json({message:"Route not Found"}))
app.listen(3001,()=>{
    console.log("Server running on Port 3001 ");
    
})