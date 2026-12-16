const express = require('express')
const db = require('../../db')
const router = express.Router()
const {verifyToken,requireRole} = require('../../middleware/authmiddleware')

router.get('/topic',verifyToken,requireRole('ผู้รับการประเมินผล'),async(req,res)=>{
    try {
        const id_member= req.user.id_member
        const [topics] = await db.query(`select * from tb_topic`)
        const [[evaRow]] = await db.query(`select * from tb_member m,tb_eva e,tb_system s where e.id_member=? and e.id_member=m.id_member and e.id_sys=s.id_sys order by e.id_eva desc`,[id_member])
        const id_eva =evaRow.id_eva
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

// แก้ไขคะแนนประเมินตนเอง ทีละ 1 ตัวบ่งชี้
router.put('/update',verifyToken,requireRole('ผู้รับการประเมินผล'),async(req,res)=>{
    try {
        const id_member = req.user.id_member
        const {id_indicate,score} = req.body

        // 1. เช็คว่าคะแนนต้องเป็น 1-4
        if(![1,2,3,4].includes(score)){
            return res.status(400).json({message:'คะแนนต้องเป็น 1-4'})
        }

        // 2. หาแบบประเมินล่าสุดของคนที่ล็อกอิน
        const [[evaRow]] = await db.query(`select * from tb_eva where id_member=? order by id_eva desc`,[id_member])
        if(!evaRow || evaRow.status_eva !== 2){
            return res.status(400).json({message:'ไม่สามารถแก้ไขคะแนนได้'})
        }
        const id_eva = evaRow.id_eva

        // 3. แก้ไขคะแนน
        await db.query(`update tb_evadetail set score_member=? where id_eva=? and id_indicate=? and status_eva=1`,[score,id_eva,id_indicate])

        // 4. คิดคะแนนรวมใหม่
        const [[sumRow]] = await db.query(`select sum(d.score_member*i.point_indicate) as total from tb_evadetail d,tb_indicate i where d.id_indicate=i.id_indicate and d.status_eva=1 and d.id_eva=?`,[id_eva])
        await db.query(`update tb_eva set total_eva=? where id_eva=?`,[sumRow.total,id_eva])

        res.json({message:'update success'})
    } catch (error) {
        console.error('Error update',error)
        res.status(500).json({message:'Error update'})
    }
})

module.exports = router