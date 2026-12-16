const express = require('express')
const db =require('../db')
const router = express.Router()

router.get('/show',async (req,res) => {
    try {
        const [rows] = await db.query(`select * from tb_doc order by id_doc desc`)
        res.json(rows)
    } catch (error) {
        console.error("error get",error);
        res.status(500).json({message:"Error get"})
    }
})

module.exports = router
