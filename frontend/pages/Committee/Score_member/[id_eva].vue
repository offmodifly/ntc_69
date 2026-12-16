<template>
    <v-container>
        <PageHeader title="ผลการประเมินของผู้รับการประเมิน" subtitle="คะแนนการประเมินของผู้รับการประเมิน"  icon="mdi-magnify" color="#007fff"></PageHeader>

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
                            <th class="text-center">คะแนนที่ได้</th>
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
                            <td class="text-center">{{ indicate.score_member*indicate.point_indicate }}</td>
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
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Committee">ย้อนกลับ </v-btn>
        </div>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api, commit, eva } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])
const id_eva = useRoute().params.id_eva

const view = (file:string)=>{
    const url = new URL(`/uploads/file_eva/${file}`,api).href
    window.open(url,'_blank')
}

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${commit}/score_member3/user/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${commit}/score_member3/topic/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)


</script>

<style scoped>

</style>