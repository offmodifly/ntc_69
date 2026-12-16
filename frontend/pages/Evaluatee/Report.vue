<template>
    <v-container>
        <PageHeader title="รายงานผลการประเมิน" subtitle="คะแนนที่กรรมการประเมินและลายเซ็นการประเมิน"  icon="mdi-magnify" color="#7d0c14"></PageHeader>

        <v-form v-if="user.status_eva === 3">

            <v-card v-for="topic,t in topics" :key="topic.id_topic" elevation="4" rounded="xl" class="mt-4">
                <v-card-title class="py-5 bg-grey">{{ Number(t)+1 }}.{{ topic.name_topic }}</v-card-title>

                <v-table hover>
                    <thead>
                        <tr>
                            <th class="text-center">ตัวชี้วัด</th>
                            <th class="text-center">รายละเอียดตัวชี้วัด</th>
                            <th class="text-center">น้ำหนักคะแนน</th>
                            <th class="text-center">คะแนนเต็ม</th>
                            <th class="text-center">คะแนนที่ได้</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="indicate,i in topic.indicates" :key="indicate.id_indicate">
                            <td class="text-center">{{ indicate.name_indicate }}</td>
                            <td class="text-center">{{ indicate.detail_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate*4 }}</td>
                            <td class="text-center">{{ averge(indicate.id_indicate) }}</td>
                        </tr>
                    </tbody>
                </v-table>
            </v-card>

            <div class="mt-4 text-end">
                <v-alert variant="flat" color="success"  ><v-icon icon="mdi-trophy" color=""/>คะแนนรวม : {{ ((user.total_commit)/3).toFixed(2) }} คะแนน</v-alert>
            </div>

            <v-card class="mt-4" elevation="4" rounded="xl">
                <v-card-text class="pa-4">
                    <div class="d-flex align-center">
                        <v-icon icon="mdi-draw" size="30" color="error"></v-icon>
                        <div class="text-title-large font-weight-bold mx-2">ลายเซ็นการประเมิน</div>
                    </div>
                </v-card-text>
                <v-row>
                    <v-col cols="12" md="4" v-for="commit in commits" :key="commit.id_commit">
                        <v-img v-if="commit.signature" :src="`http://localhost:3001/uploads/signature/${commit.signature}`" height="80" ></v-img>
                        <div v-else class="text-emphasis-medium">รอ {{ commit.level_commit }} แนบ</div>
                        <v-divider class="my-2"></v-divider>
                        <div class="text-center">{{ commit.fname }} {{ commit.lname }}</div>
                        <div class="text-medium-emphasis text-center">{{ commit.level_commit }}</div>
                    </v-col>
                </v-row>
            </v-card>

            <div class="mt-4 text-center">
                <v-btn color="warning" prepend-icon="mdi-printer" @click="print()">พิมพ์ </v-btn>
            </div>
        </v-form>
        <v-alert v-else-if="user.status_eva === 1" color="warning" type="warning" rounded="lg" variant="tonal" >ยังไม่ได้ประเมินตนเอง</v-alert>
        <v-alert v-else-if="user.status_eva === 2" color="warning" type="warning" rounded="lg" variant="tonal" >รอกรรมการดำเนินการ</v-alert>
        <!-- <v-alert v-else-if="user.status_eva === 2 ||user.status_eva === 3" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert> -->
        <v-alert v-else type="error" rounded="lg" variant="tonal" >ไม่มีแบบประเมิน</v-alert>
        <!-- <div class="mt-4 text-center" v-if="user.status_eva === 2 ||user.status_eva === 3">
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Evaluatee/Check_score">ย้อนกลับ </v-btn>
        </div> -->
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api, eva } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])
const scores =ref<any>([])
const commits =ref<any>([])

const averge = (id:number) =>{
    const s = scores.value[id] || []
    return (((s.a ?? 0)+(s.b ?? 0)+(s.c ?? 0))/3).toFixed(2) 
}

const print = ()=>{
    window.print()
}

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${eva}/selfeva/user`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${eva}/selfeva/topic`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
        const res3 = await axios.get(`${eva}/score_commit/commit`,{headers:{Authorization:`Bearer ${token}`}})
        commits.value = res3.data
        const res4 = await axios.get(`${eva}/score_commit/scores`,{headers:{Authorization:`Bearer ${token}`}})
        scores.value = res4.data
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)


</script>

<style>

@media print{
    .v-main:has(.print-full){
        padding: 0 !important;
    }
    .v-main:has(.print-full) > .v-container{
        padding: 0 !important;
    }

    .print-full{
        max-width: none !important;
        padding: 0 !important;
    }

    .print-full .v-card{
        width: 100% !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        color: black !important;
    }

    .print-full .v-table{
        width: 100% !important;
    }
}


</style>

<style scoped>
@media print {
    .v-app-bar,.v-btn,.no-p{
        display: none !important;
        margin: 0 !important;
        margin-top: 0 !important;
        padding: 0 !important;
        width: 0 !important;
    }
}
</style>