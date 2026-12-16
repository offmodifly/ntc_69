const express = require('express')
const bc = require('bcrypt')
const db = require('../../db')
const crypto =require('crypto')
const {verifyToken,requireRole} = require('../../middleware/authmiddleware')
const router = express.Router()

router.post('/save',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const {fname,lname,email,username,password,role} = req.body
        if(!password){
            return res.status(400).json({message:'กรุณากรอกรหัสผ่านเมื่อบันทึก'})
        }
        const hash = await bc.hash(password,10)
        const [rows] = await db.query(`insert into tb_member(fname,lname,email,username,password,role,statusPw) values(?,?,?,?,?,?,'n')`,[fname,lname,email,username,hash,role])
        res.json({rows,message:"save success"})
    } catch (error) {
        console.error("error save",error);
        res.status(500).json({message:"Error save"})
    }
})

router.put('/update/:id_member',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const {id_member} = req.params
        const {fname,lname,email,username,password,role} = req.body
        if(password && password.trim()){
            const hash = await bc.hash(password,10)
            const [rows] = await db.query(`update tb_member set fname=?,lname=?,email=?,username=?,password=? where id_member=?`,[fname,lname,email,username,hash,id_member])
            res.json({rows,message:"update success"})
        }else{
            const [rows] = await db.query(`update tb_member set fname=?,lname=?,email=?,username=? where id_member=?`,[fname,lname,email,username,id_member])
            res.json({rows,message:"update success"})
        }
        
    } catch (error) {
        console.error("error update",error);
        res.status(500).json({message:"Error update"})
    }
})

router.put('/resetPw/:id_member',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const {id_member} = req.params
        const [rows] = await db.query(`select role from tb_member where id_member = ?`,[id_member])
        const m =rows[0]
        if(m.role === 'ฝ่ายบุคลากร'){
            return res.status(400).json({message:"ไม่สามารถรีเซ็ตรหัสผ่านได้"})
        }
        let tempPw = ''
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
        for (let i = 0; i < 7; i++)tempPw += chars[crypto.randomInt(chars.length)]
        const hash = await bc.hash(tempPw,10)
        await db.query(`update tb_member set password=? , statusPw = 'y' where id_member =?`,[hash,id_member])
        res.json({tempPw,message:'reset success'})
    } catch (error) {
        console.error("error reset",error);
        res.status(500).json({message:"Error reset"})
    }
})

router.delete('/delete/:id_member',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const {id_member} = req.params
        const [rows] = await db.query(`delete from tb_member where id_member =?`,[id_member])
        res.json({rows,message:"delete success"})
    } catch (error) {
        console.error("error delete",error);
        res.status(500).json({message:"Error delete"})
    }
})

router.get('/pick/:id_member',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const {id_member} = req.params
        const [rows] = await db.query(`select id_member,fname,lname,email,username from tb_member where id_member =?`,[id_member])
        res.json(rows[0])
    } catch (error) {
        console.error("error get",error);
        res.status(500).json({message:"Error get"})
    }
})

router.get('/showE',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const [rows] = await db.query(`select * from tb_member where role = 'ผู้รับการประเมินผล' order by id_member desc`)
        res.json(rows)
    } catch (error) {
        console.error("error get",error);
        res.status(500).json({message:"Error get"})
    }
})

router.get('/showC',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const [rows] = await db.query(`select * from tb_member where role = 'กรรมการประเมิน' order by id_member desc`)
        res.json(rows)
    } catch (error) {
        console.error("error get",error);
        res.status(500).json({message:"Error get"})
    }
})

module.exports = router
