# Frontend (Nuxt) แบ่งเป็น 2 ช่วง
#   dev  = ใช้ในเครื่อง (docker-compose.yml) แก้โค้ดแล้วหน้าเว็บเปลี่ยนทันที
#   prod = ใช้บน Production (.gitlab-ci.yml) build เป็นเว็บจริง โหลดเร็วกว่า

# ---------- dev ----------
FROM node:24 AS dev
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 3000
CMD ["npm","run","dev","--","--host","0.0.0.0"]

# ---------- prod ----------
FROM dev AS prod
RUN npm run build
CMD ["node",".output/server/index.mjs"]
