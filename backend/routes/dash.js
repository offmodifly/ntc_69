const express = require('express')
const db = require('../db')
const { verifyToken, requireRole } = require('../middleware/authmiddleware')
const router = express.Router()

router.get('/staff',verifyToken,requireRole('ฝ่ายบุคลากร'),async(req,res)=>{
    try {
        const [[staff]] = await db.query(`select count(*)as total from tb_member where role='ฝ่ายบุคลากร'`)
        const [[eva]] = await db.query(`select count(*)as total from tb_member where role='ผู้รับการประเมินผล'`)
        const [[commit]] = await db.query(`select count(*)as total from tb_member where role='กรรมการประเมิน'`)
        const [[evaCount]] = await db.query(`select count(*)as total from tb_eva`)
        const [[y]] = await db.query(`select count(*)as total from tb_eva where status_eva = 3`)
        const [[n]] = await db.query(`select count(*)as total from tb_eva where status_eva != 3`)
        res.json({
            box:[
                {title:'ฝ่ายบุคลากร',value:staff.total || 0,color:'#647687',icon:'mdi-account-tie'},
                {title:'ผู้รับการประเมินผล',value:eva.total || 0,color:'error',icon:'mdi-account-school'},
                {title:'กรรมการประเมิน',value:commit.total || 0,color:'#007fff',icon:'mdi-account-school'},
            ],
            box2:[
                {title:'แบบประเมินผลทั้งหมด',value:evaCount.total || 0,color:'#009488',icon:'mdi-file-document-multiple'},
                {title:'แบบประเมินผลที่ประเมินแล้ว',value:evaCount.total > 0 ? `${(y.total*100/evaCount.total).toFixed(2)}%` : '00.00%',color:'success',icon:'mdi-check-circle'},
                {title:'แบบประเมินผลที่ยังไม่ได้ประเมิน',value:evaCount.total > 0 ? `${(n.total*100/evaCount.total).toFixed(2)}%` : '00.00%',color:'warning',icon:'mdi-file-document-alert'},
            ],
            chart:[
                {key:1,title:'ฝ่ายบุคลากร',value:staff.total || 0,color:'#647687',icon:'mdi-account-tie'},
                {key:2,title:'ผู้รับการประเมินผล',value:eva.total || 0,color:'#ff2534',icon:'mdi-account-school'},
                {key:3,title:'กรรมการประเมิน',value:commit.total || 0,color:'#007fff',icon:'mdi-account-school'},
            ],
            chart2:[
                {key:1,title:'แบบประเมินผลที่ประเมินแล้ว',value:y.total,color:'green',icon:'mdi-check-circle'},
                {key:2,title:'แบบประเมินผลที่ยังไม่ได้ประเมิน',value:n.total,color:'orange',icon:'mdi-file-document-alert'},
            ]
        })
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'ERrror get'})
    }
})

router.get('/eva',verifyToken,requireRole('ผู้รับการประเมินผล'),async(req,res)=>{
    try {
        const id_member = req.user.id_member
        const [[evaCount]] = await db.query(`select count(*)as total from tb_member m,tb_eva e where e.id_member=? and e.id_member=m.id_member`,[id_member ])
        const [[y]] = await db.query(`select count(*)as total from tb_member m,tb_eva e where e.id_member=? and e.id_member=m.id_member and status_eva!=1`,[id_member ])
        const [[n]] = await db.query(`select count(*)as total from tb_member m,tb_eva e where e.id_member=? and e.id_member=m.id_member and status_eva=1`,[id_member ])
        res.json({
            box:[
                {title:'แบบประเมินผลทั้งหมด',value:evaCount.total || 0},
                {title:'แบบประเมินผลที่ประเมินแล้ว',value:evaCount.total > 0 ? `${(y.total*100/evaCount.total).toFixed(2)}%` : '00.00%'},
                {title:'แบบประเมินผลที่ยังไม่ได้ประเมิน',value:evaCount.total > 0 ? `${(n.total*100/evaCount.total).toFixed(2)}%` : '00.00%'},
            ]
        })
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'ERrror get'})
    }
})

module.exports = router