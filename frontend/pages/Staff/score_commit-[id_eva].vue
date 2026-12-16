<template>
    <v-container>
        <PageHeader title="ผลการประเมินขอกรรมการประเมิน" subtitle="คะแนนการประเมินของกรรมการประเมิน"  icon="mdi-magnify"></PageHeader>

        <v-form v-if="user.status_eva === 3">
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
                            <th class="text-center">ประธาน</th>
                            <th class="text-center">กรรมการ</th>
                            <th class="text-center">เลขา</th>
                            <th class="text-center">คะแนนที่ได้</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="indicate,i in topic.indicates" :key="indicate.id_indicate">
                            <td class="text-center">{{ indicate.name_indicate }}</td>
                            <td class="text-center">{{ indicate.detail_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate }}</td>
                            <td class="text-center">{{ indicate.point_indicate*4 }}</td>
                            <td class="text-center">{{ scores[indicate.id_indicate]?. a ?? 'รอประธานประเมิน' }}</td>
                            <td class="text-center">{{ scores[indicate.id_indicate]?. b ?? 'รอกรรมการประเมิน' }}</td>
                            <td class="text-center">{{ scores[indicate.id_indicate]?. c ?? 'รอเลขาประเมิน' }}</td>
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
                        <v-icon icon="mdi-comment-text" size="30"></v-icon>
                        <div class="text-title-large font-weight-bold mx-2">ข้อเสนอแนะของกรรมการ</div>
                    </div>
                </v-card-text>
                <v-list>
                    <v-list-item v-for="commit in commits" :key="commit.id_commit" :title="commit.level_commit" :subtitle="commit.detail_commit || 'รอการประเมิน'" prepend-icon="mdi-account-star"></v-list-item>
                </v-list>
            </v-card>
        </v-form>
        <v-alert v-else-if="user.status_eva === 1" color="warning" type="warning" rounded="lg" variant="tonal" >ยังไม่ได้ประเมินตนเอง</v-alert>
        <v-alert v-else-if="user.status_eva === 2" color="warning" type="warning" rounded="lg" variant="tonal" >รอกรรมการดำเนินการ</v-alert>
        <!-- <v-alert v-else-if="user.status_eva === 2 ||user.status_eva === 3" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert> -->
        <v-alert v-else type="error" rounded="lg" variant="tonal" >ไม่มีแบบประเมิน</v-alert>
        <div class="mt-4 text-center" v-if="user.status_eva === 2 ||user.status_eva === 3">
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Staff/score_commitList">ย้อนกลับ </v-btn>
        </div>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api, eva, staff } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])
const scores =ref<any>([])
const commits =ref<any>([])
const id_eva = useRoute().params.id_eva

const averge = (id:number) =>{
    const s = scores.value[id] || []
    return (((s.a ?? 0)+(s.b ?? 0)+(s.c ?? 0))/3).toFixed(2) 
}

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${staff}/score_member/user/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${staff}/score_commit/topic/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
        const res3 = await axios.get(`${staff}/score_commit/commit/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        commits.value = res3.data
        const res4 = await axios.get(`${staff}/score_commit/scores/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        scores.value = res4.data
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)


</script>

<style scoped>

</style>