<template>
    <v-container>
        <PageHeader title="ผลการประเมินของผู้รับการประเมิน" subtitle="คะแนนการประเมินของผู้รับการประเมิน"  icon="mdi-magnify" color="#7d0c14"></PageHeader>

        <v-form v-if="user.status_eva === 2 || user.status_eva === 3">
            <v-card elevation="4" rounded="xl"  class="pa-4">
                <v-list-item :title="`${user.fname}-${user.lname}`" :subtitle="`รอบที่${user.round_sys} ปี ${user.year_sys}`" prepend-icon="mdi-account-circle"></v-list-item>
            </v-card>

            <v-card v-for="topic,t in topics" :key="topic.id_topic" elevation="4" rounded="xl" class="mt-4">
                <v-card-title class="py-5 bg-grey">{{ Number(t)+1 }}.{{ topic.name_topic }}</v-card-title>

                <v-table hover>
                    <thead>
                        <tr>
                            <th class="text-center">ตัวชี้วัด</th>
                            <th class="text-center">รายละเอียดตัวชี้วัด</th>
                            <th class="text-center">น้ำหนักคะแนน</th>
                            <th class="text-center">คะแนนเต็ม</th>
                            <th class="text-center">ไฟล์เอกสาร</th>
                            <th class="text-center">รายละเอียด</th>
                            <th class="text-center">คะแนนที่ประเมิน (1-4)</th>
                            <th class="text-center">คะแนนที่ได้</th>
                            <th class="text-center" v-if="user.status_eva === 2">แก้ไขคะแนน</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="indicate,i in topic.indicates" :key="indicate.id_indicate">
                            <td class="text-center">{{ indicate.name_indicate }}</td>
                            <td class="text-center">{{ indicate.detail_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate*4 }}</td>
                            <td class="text-center">
                                <v-btn v-if="indicate.file_eva" rounded="circle" color="info" size="small" variant="tonal" icon="mdi-eye" @click="view(indicate.file_eva)"></v-btn>
                                <span v-else>-</span>
                            </td>
                            <td class="text-center" style="white-space: pre-line">{{ indicate.detail_eva || '-' }}</td>
                            <td class="text-center">{{ indicate.score_member }}</td>
                            <td class="text-center">{{ indicate.score_member*indicate.point_indicate }}</td>
                            <td class="text-center" v-if="user.status_eva === 2">
                                <!-- แถวที่กำลังแก้ไข -->
                                <div v-if="editId === indicate.id_indicate">
                                    <v-select label="คะแนน 1-4" v-model="newScore" :items="[1,2,3,4]" variant="outlined" density="compact" rounded="lg" min-width="120" class="mt-2" hide-details></v-select>
                                    <v-btn class="ma-1" color="success" size="small" variant="tonal" @click="saveEdit()">บันทึก</v-btn>
                                    <v-btn class="ma-1" color="error" size="small" variant="tonal" @click="editId = null">ยกเลิก</v-btn>
                                </div>
                                <!-- แถวปกติ -->
                                <v-btn v-else rounded="circle" color="warning" size="small" variant="tonal" icon="mdi-pencil" @click="edit(indicate)"></v-btn>
                            </td>
                        </tr>
                    </tbody>
                </v-table>
            </v-card>

            <div class="mt-4 text-end">
                <v-alert variant="flat" color="success"  ><v-icon icon="mdi-trophy" color=""/>คะแนนรวม : {{ user.total_eva }} คะแนน</v-alert>
            </div>
        </v-form>
        <v-alert v-else-if="user.status_eva === 1" color="warning" type="warning" rounded="lg" variant="tonal" >ยังไม่ได้ประเมินตนเอง</v-alert>
        <!-- <v-alert v-else-if="user.status_eva === 2 ||user.status_eva === 3" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert> -->
        <v-alert v-else type="error" rounded="lg" variant="tonal" >ไม่มีแบบประเมิน</v-alert>
        <div class="mt-4 text-center" v-if="user.status_eva === 2 ||user.status_eva === 3">
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Evaluatee/Check_score">ย้อนกลับ </v-btn>
        </div>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api, eva } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])

const view = (file:string)=>{
    const url = new URL(`/uploads/file_eva/${file}`,api).href
    window.open(url,'_blank')
}

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${eva}/selfeva/user`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${eva}/score_member/topic`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)

const editId = ref<any>(null)   // รหัสตัวบ่งชี้ที่กำลังแก้ไข
const newScore = ref(1)         // คะแนนใหม่ที่เลือก

// กดปุ่มดินสอ : จำว่าแก้ไขแถวไหน และดึงคะแนนเดิมมาแสดง
const edit = (indicate:any)=>{
    editId.value = indicate.id_indicate
    newScore.value = indicate.score_member
}

// กดปุ่มบันทึก : ส่งคะแนนใหม่ไปที่ backend
const saveEdit = async()=>{
    const token = localStorage.getItem('token')
    try {
        await axios.put(`${eva}/score_member/update`,{id_indicate:editId.value,score:newScore.value},{headers:{Authorization:`Bearer ${token}`}})
        alert('แก้ไขคะแนนสำเร็จ')
        editId.value = null
        await fetch()
    } catch (err:any) {
        console.error('Error Update',err)
        alert(err.response?.data?.message || 'แก้ไขคะแนนไม่สำเร็จ')
    }
}

</script>

<style scoped>

</style>