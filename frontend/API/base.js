// เรียก backend ที่ "เครื่องเดียวกับที่เปิดเว็บ" พอร์ต 3001
// เปิดในเครื่องตัวเอง = localhost, เปิดบน Production = IP ของ Production
const host = import.meta.client ? window.location.hostname : 'localhost'
export const server = `http://${host}:3001`
const base = `${server}/api`
export const staff = `${base}/Staff`
export const eva = `${base}/Eva`
export const commit = `${base}/Commit`
export const api = `${base}`
