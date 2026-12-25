# NTC Evaluation System

ระบบประเมินบุคลากร วิทยาลัยเทคนิคน่าน ใช้เป็นโปรเจกต์สอนนักเรียน ปวช. 3

## แนวทางการเขียนโค้ด

- ตอบและอธิบายเป็นภาษาไทย
- โค้ดต้องง่ายพอให้เด็ก ปวช. อ่านเข้าใจ: ใช้ `if` ตรงๆ ฟังก์ชันสั้นๆ ไม่เพิ่ม library หรือแยกชั้นโค้ดโดยไม่จำเป็น
- ใส่คอมเมนต์ภาษาไทยสั้นๆ ถ้ามีหลายขั้นตอนให้ใส่เลขกำกับ (1, 2, 3)
- ทำตามรูปแบบของไฟล์ข้างเคียง ฟีเจอร์ที่คล้ายกันใช้ชื่อตัวแปรและฟังก์ชันเหมือนกัน เช่น `editId`, `newScore`, `edit()`, `saveEdit()`

## โครงสร้าง

- `frontend/` Nuxt 4 + Vuetify 4 หน้าเว็บแยกตามฝ่ายใน `pages/Staff`, `pages/Evaluatee`, `pages/Committee`
- `frontend/layouts/default.vue` เมนูของแต่ละฝ่าย เพิ่มหน้าใหม่แล้วต้องเพิ่มเมนูที่นี่
- `frontend/API/base.js` URL ของ API (`staff`, `eva`, `commit`, `api`)
- `backend/` Express 5 + mysql2 เขียน SQL ตรงๆ route แยกใน `routes/Staff`, `routes/Eva`, `routes/Commit` และลงทะเบียนใน `index.js`
- `database/ntc_db.sql` โครงสร้างและข้อมูลเริ่มต้น MySQL รันไฟล์นี้เฉพาะตอนสร้าง volume ครั้งแรก

## การรัน

- ในเครื่อง: คัดลอก `.env.example` เป็น `.env` แล้วรัน `docker compose up -d --build` (ใช้ `docker-compose.yml`)
- Production: deploy อัตโนมัติด้วย `.gitlab-ci.yml` และ `docker-compose.deploy.yml` เมื่อ push เข้า `main` บน GitLab (Runner แบบ shell tag `deploy` อยู่บนเครื่อง Production, build บนเครื่องนั้น, ค่าลับอยู่ใน GitLab CI/CD Variables) ดูขั้นตอนใน `DEPLOY.md`
- เว็บ http://localhost:3000, API http://localhost:3001, phpMyAdmin http://localhost:8080
- แก้โค้ดแล้ว frontend และ backend ในเครื่องโหลดใหม่เอง ไม่ต้องรีสตาร์ต
- หน้าเว็บเรียก API ที่เครื่องเดียวกับที่เปิดเว็บ พอร์ต 3001 (`frontend/API/base.js`) และ backend อนุญาตเว็บตาม `CORS_ORIGIN` ห้ามเขียน `localhost` ตายตัวในโค้ด ให้ใช้ `server` หรือ `api` จาก `base.js`
- `frontend/Dockerfile` มี 2 target: `dev` สำหรับในเครื่อง และ `prod` (nuxt build) สำหรับ Production
- ชื่อ container ในเครื่องคือ `ntc69_*` อาจชนกับโปรเจกต์อื่น ตรวจด้วย `docker ps -a` ก่อน และห้ามหยุดหรือลบ container ของโปรเจกต์อื่นโดยไม่ถาม
- โปรเจกต์นี้ไม่มีชุดทดสอบอัตโนมัติ

## ผู้ใช้และสิทธิ์

ค่า `role` เป็นภาษาไทยและต้องตรงทุกตัวอักษร: `ฝ่ายบุคลากร`, `ผู้รับการประเมินผล`, `กรรมการประเมิน`

API ที่ต้องล็อกอินใช้ `verifyToken, requireRole('...')` และใช้ `req.user.id_member` จาก token เสมอ ไม่รับรหัสผู้ใช้จากหน้าเว็บ

## ความหมายของ status_eva (ระวังสับสน)

ชื่อคอลัมน์เดียวกัน แต่ความหมายต่างกันในแต่ละตาราง

| ค่า | `tb_eva` (ขั้นตอน) | `tb_evadetail` (คะแนนของใคร) |
|---|---|---|
| 1 | ยังไม่ได้ประเมินตนเอง | ผู้รับการประเมิน (`score_member`) |
| 2 | ประเมินตนเองแล้ว | ประธาน (`score_commit`) |
| 3 | กรรมการให้คะแนนและเซ็นครบ 3 คน | กรรมการ (`score_commit`) |
| 4 | - | เลขา (`score_commit`) |

- คะแนนดิบเป็น 1-4 คะแนนที่ได้ = คะแนนดิบ x `point_indicate`
- แก้คะแนนแล้วต้องคิด `total_eva` หรือ `total_commit` ใหม่ทุกครั้ง
- `total_commit` เป็นผลรวมของกรรมการทุกคน หน้าเว็บนำไปหาร 3
- แก้คะแนนได้เฉพาะตอน `tb_eva.status_eva = 2`
- `detail_eva` เก็บคำอธิบายหลายกล่องเป็นข้อความเดียว คั่นด้วย `\n` ตอนแสดงผลใช้ `white-space: pre-line`
- วันที่จาก API มีเวลาติดมาด้วย ใช้ `.slice(0,10)` ก่อนใส่ใน input แบบ date หรือนำไปเทียบ

## ความปลอดภัย

- repo บน GitHub เป็นสาธารณะ ห้าม commit `.env` (ทั้งในเครื่องและ Production), `database/test-accounts.example.txt` และไฟล์ใน `backend/uploads`
- ห้ามเขียนรหัสผ่านหรือคีย์ลงในโค้ด ให้อ่านจาก `process.env`
- ทดสอบหน้ากู้คืนข้อมูลกับฐานข้อมูลแยกเท่านั้น เพราะข้อมูลเดิมจะถูกแทนที่และย้อนกลับไม่ได้

## ปัญหาที่ยังไม่ได้แก้

- `POST /api/auth/regis` ไม่ตรวจ `role` คนนอกจึงสมัครเป็นฝ่ายบุคลากรได้
- `/api/Staff/backup/restore` ตรวจแค่บรรทัดแรกของไฟล์ ใช้สอนในเครื่องเท่านั้น
