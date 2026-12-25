# Backend (Express) ใช้ได้ทั้งในเครื่องและบน Production
FROM node:24
WORKDIR /app

# 1. ติดตั้ง package ก่อน (ถ้า package.json ไม่เปลี่ยน Docker จะใช้ของเดิม build เร็วขึ้น)
COPY package*.json ./
RUN npm ci

# 2. คัดลอกโค้ด (ไฟล์ที่ไม่ต้องการอยู่ใน .dockerignore)
COPY . .

EXPOSE 3001
# บน Production รันด้วย node ส่วนในเครื่อง docker-compose.yml สั่งใช้ nodemon แทน
CMD ["npm","start"]
