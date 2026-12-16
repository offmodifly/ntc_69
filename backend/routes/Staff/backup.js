const express = require('express')
const bc = require('bcrypt')
const db = require('../../db')
const crypto =require('crypto')
const mysql2 =require('mysql2')
const {verifyToken,requireRole} = require('../../middleware/authmiddleware')
const router = express.Router()

async function getTable() {
    try {
        const [rows] = await db.query(`select table_name as name from information_schema.tables where table_schema = DATABASE() and table_type='BASE TABLE' order by table_name desc`)
        return rows
    } catch (error) {
        console.error("error get",error);
        
    }
}

router.post('/save',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        const selected = req.body?.tables
        const existing = (await getTable()).map((t)=>t.name)

        if(!Array.isArray(selected) || selected.length === 0 || !selected.every((t)=> existing.includes(t))){
            return res.status(400).json({message:"ตารางไม่มีจริง"})
        }
        const line = [
            '-- NTC EVALUATION SYSTEM database-backup',
            `-- Generated at ${new Date().toISOString()}`,
            'SET NAMES utf8mb4;',
            'SET FOREIGN_KEY_CHECKS = 0;'
        ]
        for(const table of new Set(selected)){
            const [[create]] = await db.query(`show create table ??`,[table])
            const [rows] = await db.query(`select * from ??`,[table])

            line.push(`-- Table: ${table}`)
            line.push(mysql2.format(`DROP TABLE IF EXISTS ??;`,[table]))
            line.push(`${create['Create Table']};`)

            for(const row of rows){
                line.push(mysql2.format(`insert into ?? set ?;`,[table,row]))
            }
            line.push('')
        }
        line.push('SET FOREIGN_KEY_CHECKS = 1;')
        res.attachment('database-backup.sql').send(line.join('\n'))
    } catch (error) {
        console.error("error save",error);
        res.status(500).json({message:"Error save"})
    }
})



router.get('/show',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    try {
        res.json(await getTable())
    } catch (error) {
        console.error("error get",error);
        res.status(500).json({message:"Error get"})
    }
})



// กู้คืนข้อมูลจากไฟล์ .sql ที่ได้จากหน้าสำรองข้อมูล
router.post('/restore',verifyToken,requireRole('ฝ่ายบุคลากร'),async (req,res) => {
    let conn
    try {
        // 1. เช็คว่ามีไฟล์ส่งมา
        const file = req.files?.file
        if(!file){
            return res.status(400).json({message:"กรุณาเลือกไฟล์"})
        }

        // 2. เช็คบรรทัดแรก ว่าเป็นไฟล์สำรองของระบบนี้
        const sql = file.data.toString('utf8')
        if(!sql.startsWith('-- NTC EVALUATION SYSTEM')){
            return res.status(400).json({message:"ไม่ใช่ไฟล์สำรองของระบบนี้"})
        }

        // 3. เชื่อมต่อฐานข้อมูลแบบรันได้หลายคำสั่ง แล้วรันไฟล์ (ค่า DB_ อยู่ใน Docker-compose.yml)
        conn = mysql2.createConnection({
            host:process.env.DB_HOST,
            user:process.env.DB_USER,
            password:process.env.DB_PASSWORD,
            database:process.env.DB_DATABASE,
            multipleStatements:true
        }).promise()
        await conn.query(sql)

        res.json({message:"restore success"})
    } catch (error) {
        console.error("error restore",error);
        res.status(500).json({message:"กู้คืนข้อมูลไม่สำเร็จ"})
    } finally {
        // 4. ปิดการเชื่อมต่อทุกครั้ง
        if(conn)await conn.end()
    }
})

module.exports = router
