const express = require('express')
const db = require('../../db')
const router = express.Router()
const {verifyToken,requireRole} = require('../../middleware/authmiddleware')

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
        const [[RowComit]] = await db.query(`select * from tb_commit where id_member=? and id_eva=?`,[id_member,id_eva])
        var statusCommit = 0
        if(RowComit.level_commit === 'ประธาน'){
            statusCommit = 2
        }else if(RowComit.level_commit === 'กรรมการ'){
            statusCommit =  3
        }else if(RowComit.level_commit === 'เลขา'){
            statusCommit = 4
        }
        const [indicates] = await db.query(`select * from tb_indicate i,tb_evadetail d where d.id_indicate=i.id_indicate and status_eva = ? and d.id_eva=?`,[statusCommit,id_eva])
        const result = topics.map(t=>({
            ...t,indicates:indicates.filter((i)=> i.id_topic === t.id_topic)
        }))
        res.json(result)
    } catch (error) {
        console.error('Error get',error)
        res.status(500).json({message:'Errro get'}) 
    }
})

// แก้ไขคะแนนของกรรมการ ทีละ 1 ตัวบ่งชี้
router.put('/update/:id_eva',verifyToken,requireRole('กรรมการประเมิน'),async(req,res)=>{
    try {
        const id_member = req.user.id_member
        const id_eva = req.params.id_eva
        const {id_indicate,score} = req.body

        // 1. เช็คว่าคะแนนต้องเป็น 1-4
        if(![1,2,3,4].includes(score)){
            return res.status(400).json({message:'คะแนนต้องเป็น 1-4'})
        }

        // 2. เช็คว่าเป็นกรรมการของแบบประเมินนี้ และการประเมินยังไม่เสร็จสิ้น
        const [[row]] = await db.query(`select * from tb_commit c,tb_eva e where c.id_eva=e.id_eva and c.id_member=? and c.id_eva=?`,[id_member,id_eva])
        if(!row || row.status_commit !== 'y' || row.status_eva !== 2){
            return res.status(400).json({message:'ไม่สามารถแก้ไขคะแนนได้'})
        }

        // 3. หาว่าเป็นกรรมการตำแหน่งไหน
        var statusCommit = 0
        if(row.level_commit === 'ประธาน'){
            statusCommit = 2
        }else if(row.level_commit === 'กรรมการ'){
            statusCommit = 3
        }else if(row.level_commit === 'เลขา'){
            statusCommit = 4
        }

        // 4. แก้ไขคะแนน เฉพาะของตัวเอง
        await db.query(`update tb_evadetail set score_commit=? where id_eva=? and id_indicate=? and status_eva=?`,[score,id_eva,id_indicate,statusCommit])

        // 5. คิดคะแนนรวมของกรรมการทุกคนใหม่
        const [[sumRow]] = await db.query(`select sum(d.score_commit*i.point_indicate) as total from tb_evadetail d,tb_indicate i where d.id_indicate=i.id_indicate and d.id_eva=?`,[id_eva])
        await db.query(`update tb_eva set total_commit=? where id_eva=?`,[sumRow.total,id_eva])

        res.json({message:'update success'})
    } catch (error) {
        console.error('Error update',error)
        res.status(500).json({message:'Error update'})
    }
})

module.exports = router