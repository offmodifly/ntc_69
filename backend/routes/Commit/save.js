const express = require('express')
const db = require('../../db')
const path = require('path')
const { verifyToken, requireRole } = require('../../middleware/authmiddleware')
const router= express.Router()
const uploadDir = path.join(__dirname,"../../uploads/file_eva")


router.get('/user/:id_eva',verifyToken,requireRole('กรรมการประเมิน'),async(req,res)=>{
    try {
        const id_member =req.user.id_member
        const id_eva = req.params.id_eva
        const [rows] = await db.query(`select * from tb_member m,tb_eva e,tb_system s,tb_commit c where c.id_member=? and c.id_eva=? and c.id_eva=e.id_eva and e.id_member=m.id_member and e.id_sys=s.id_sys order by e.id_eva desc`,[id_member,id_eva])
        res.json(rows[0])
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'Errro get'})
    }
})

router.get('/topic/:id_eva',verifyToken,requireRole('กรรมการประเมิน'),async(req,res)=>{
    try {
        const id_member= req.user.id_member
        const id_eva = req.params.id_eva
        const [topics] = await db.query(`select * from tb_topic`)
        const [indicates] = await db.query(`select * from tb_indicate i,tb_evadetail d where d.id_indicate=i.id_indicate and status_eva in (1) and d.id_eva=?`,[id_eva])
        const result = topics.map(t=>({
            ...t,indicates:indicates.filter((i)=> i.id_topic === t.id_topic)
        }))
        res.json(result)
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'Errro get'}) 
    }
})

router.post('/save/:id_eva',verifyToken,requireRole('กรรมการประเมิน'),async(req,res)=>{
    try {
        const id_member = req.user.id_member
        const id_eva = req.params.id_eva
        const detail_commit = req.body.detail_commit
        const [[RowComit]] = await db.query(`select * from tb_commit where id_member=? and id_eva=?`,[id_member,id_eva])
        var statusCommit = 0
        if(RowComit.level_commit === 'ประธาน'){
            statusCommit = 2
        }else if(RowComit.level_commit === 'กรรมการ'){
            statusCommit =  3
        }else if(RowComit.level_commit === 'เลขา'){
            statusCommit = 4
        }
        const scores = JSON.parse(req.body.scores)
        for(const item of scores){
            await db.query(`insert into tb_evadetail (id_eva,id_indicate,status_eva,score_commit) values(?,?,?,?)`,[id_eva,item.id_indicate,statusCommit,item.score])   
        }
        const [[sumRow]] = await db.query(`select coalesce(sum(score_commit*(select i.point_indicate from tb_indicate i where d.id_indicate=i.id_indicate)),0)as total from tb_evadetail d where d.id_eva=?`,[id_eva])
        await db.query(`update tb_eva set total_commit=? where id_eva=?`,[sumRow.total,id_eva])
        await db.query(`update tb_commit set detail_commit =? , status_commit =? where id_member=? and id_eva=?`,[detail_commit,'y',id_member,id_eva])
        res.status(201).json({message:'Update success'})
    } catch (error) {
        console.error('Error post',error)
        res.status(500).json({message:'Errro post'})
    }
})

module.exports = router

