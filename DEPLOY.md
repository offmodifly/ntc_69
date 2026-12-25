# การ Deploy ขึ้น Production ด้วย GitLab CI/CD

ใช้แบบเดียวกับโปรเจกต์ pes: GitLab Runner อยู่บนเครื่อง Production แล้ว build และรันในเครื่องนั้นเลย

```
git push -> GitLab สั่ง Runner บน Production -> ตรวจ build -> docker compose up --build -> เช็ค /health
```

| เครื่อง | IP | หน้าที่ |
|---|---|---|
| Server 1 | 10.20.30.101 | GitLab |
| Production | 10.20.30.102 | GitLab Runner แบบ shell (tag `deploy`) และรันระบบ |

ไฟล์ที่เกี่ยวข้อง: `.gitlab-ci.yml`, `docker-compose.deploy.yml`, `backend/Dockerfile`, `frontend/Dockerfile`

## 1. Production: ตรวจ Runner (ทำครั้งเดียว ถ้าใช้ Runner เดียวกับ pes ข้ามได้)

1. ติดตั้ง GitLab Runner แบบ **shell** บน 10.20.30.102 และ register กับ GitLab โดยใส่ tag `deploy`
2. ให้ user `gitlab-runner` ใช้ docker ได้ แล้ว restart runner

```bash
sudo usermod -aG docker gitlab-runner
sudo gitlab-runner restart
```

3. เครื่อง Production ต้องมี `docker compose` และ `curl`
4. ถ้า Runner ของ pes เป็นแบบ "เฉพาะโปรเจกต์" ให้เปิดใช้กับโปรเจกต์นี้ด้วย: Settings > CI/CD > Runners > Enable

## 2. GitLab: ตั้งค่าโปรเจกต์ (ทำครั้งเดียว)

เพิ่มตัวแปรที่ Settings > CI/CD > Variables (ไม่ต้องติ๊ก Protect variable ถ้า main ไม่ได้ protect)

| Key | Value | หมายเหตุ |
|---|---|---|
| `DB_PASSWORD` | รหัส root ของ MySQL | Masked |
| `JWT_SECRET` | ข้อความสุ่มยาวๆ เช่นผลจาก `openssl rand -hex 32` | Masked |
| `CORS_ORIGIN` | `http://10.20.30.102:3000` | ไม่ต้องใส่ถ้าใช้ IP นี้ |

## 3. Push โค้ดขึ้น GitLab

```bash
git remote add gitlab https://gitlab.vecskill.ovec/root/ntc69.git
git push gitlab main
```

ดูผลที่ Build > Pipelines ต้องผ่าน `prepare-runner-workspace`, `frontend-build`, `backend-dependencies` และ `deploy`
จากนั้นเปิด http://10.20.30.102:3000

## คำสั่งที่ใช้บ่อยบน Production

สั่งในโฟลเดอร์โปรเจกต์ที่ Runner clone ไว้ (ดู path ได้จาก log ของ job)

```bash
docker compose -p ntc69 -f docker-compose.deploy.yml ps                 # ดูสถานะ
docker compose -p ntc69 -f docker-compose.deploy.yml logs -f backend    # ดู log
DB_PASSWORD=... docker compose -p ntc69 -f docker-compose.deploy.yml --profile tools up -d phpmyadmin   # เปิด phpMyAdmin ที่พอร์ต 8080
```

ย้อนกลับเวอร์ชันเก่า: ที่ Build > Pipelines เลือก pipeline ของ commit เก่า แล้วกด Retry ที่ job `deploy`

## ปัญหาที่พบบ่อย

| อาการ | สาเหตุ |
|---|---|
| Job ค้าง Pending | ไม่มี Runner tag `deploy` ที่ Online หรือยังไม่ได้เปิด Runner ให้โปรเจกต์นี้ |
| `permission denied ... docker.sock` | user `gitlab-runner` ยังไม่อยู่ในกลุ่ม docker |
| `ยังไม่ได้ตั้ง DB_PASSWORD` | ยังไม่ได้เพิ่มตัวแปรในข้อ 2 หรือติ๊ก Protect ไว้แต่ branch ไม่ได้ protect |
| job `deploy` วนจนหมดเวลา | ดู log ท้าย job ส่วนมาก MySQL ยังโหลดข้อมูลครั้งแรกไม่เสร็จ ให้กด Retry |
| เปิดเว็บได้แต่ล็อกอินขึ้น Network Error | `CORS_ORIGIN` ไม่ตรงกับ URL ที่เปิดเว็บ |
| แก้ `DB_PASSWORD` แล้วต่อฐานข้อมูลไม่ได้ | รหัสถูกตั้งตอนสร้างฐานข้อมูลครั้งแรกเท่านั้น |
| พอร์ต 3000/3001 ถูกใช้แล้ว | มีโปรแกรมอื่นบน Production ใช้พอร์ตนี้ แก้ `ports` ใน `docker-compose.deploy.yml` |
