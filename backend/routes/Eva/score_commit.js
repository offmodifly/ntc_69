const express = require('express')
const db = require('../../db')
const path = require('path')
const { verifyToken, requireRole } = require('../../middleware/authmiddleware')
const router= express.Router()
const uploadDir = path.join(__dirname,"../../uploads/file_eva")


router.get('/commit',verifyToken,requireRole('ผู้รับการประเมินผล'),async(req,res)=>{
    try {
        const id_member =req.user.id_member
        const [rows] = await db.query(`select * from tb_member m,tb_eva e,tb_system s,tb_commit c where e.id_member=? and c.id_eva=e.id_eva and c.id_member=m.id_member and e.id_sys=s.id_sys order by c.id_eva desc`,[id_member])
        res.json(rows)
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'Errro get'})
    }
})

router.get('/scores',verifyToken,requireRole('ผู้รับการประเมินผล'),async(req,res)=>{
    try {
        const id_member= req.user.id_member
        const [topics] = await db.query(`select * from tb_topic`)
        const [[evaRow]] = await db.query(`select * from tb_member m,tb_eva e,tb_system s where e.id_member=? and e.id_member=m.id_member and e.id_sys=s.id_sys order by e.id_eva desc`,[id_member])
        const id_eva =evaRow.id_eva
        const [rows] = await db.query(`select * from tb_indicate i,tb_evadetail d where d.id_indicate=i.id_indicate and status_eva in (2,3,4) and d.id_eva=?`,[id_eva])
        const scores  = {}
        rows.map(row=>{
            const id_indicate = row.id_indicate
            const status_eva = row.status_eva
            const point_indicate = row.point_indicate
            const score_commit = row.score_commit
            if(!scores[id_indicate]){
                scores[id_indicate]={
                    a:null,
                    b:null,
                    c:null,
                }
            }
            if(status_eva === 2)scores[id_indicate].a = score_commit*point_indicate
            if(status_eva === 3)scores[id_indicate].b = score_commit*point_indicate
            if(status_eva === 4)scores[id_indicate].c = score_commit*point_indicate
        })
        res.json(scores)
        res.status(201).json({message:"GET SUCCESS"})
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'Errro get'}) 
    }
})

module.exports = router