<template>
    <v-container>
        <PageHeader title="แบบประเมินผู้รับการประเมิน" subtitle="ใส่คะแนนประเมิน 1-4 และใส่ข้อเสนอแนะได้"  icon="mdi-clipboard-edit" color="#007fff"></PageHeader>

        <v-form v-if="user.status_commit === 'n'" @submit.prevent="saveScore">
            <v-card elevation="4" rounded="xl"  class="pa-4">
                <v-list-item :title="`${user.fname}-${user.lname}`" :subtitle="`รอบที่${user.round_sys} ปี ${user.year_sys}`" prepend-icon="mdi-account-circle"></v-list-item>
            </v-card>

            <v-card v-for="topic,t in topics" :key="topic.id_topic" elevation="4" rounded="xl" class="mt-4">
                <v-card-title class="py-5 bg-grey">{{ Number(t)+1 }}.{{ topic.name_topic }}</v-card-title>

                <v-card-text v-for="indicate,i in topic.indicates" :key="indicate.id_indicate">
                    <div class="text-body-medium">{{ Number(t)+1 }}.{{ Number(i)+1 }}.{{ indicate.name_indicate }}</div>
                    <div>รายละเอียดตัวชี้วัด : {{ indicate.detail_indicate }}</div>
                    <v-chip class="mb-4 me-4" variant="outlined" size="small">น้ำหนักคะแนน : {{ indicate.point_indicate }}</v-chip>
                    <v-chip class="mb-4" color="info" variant="outlined" size="small">คะแนนเต็ม : {{ indicate.point_indicate*4 }}</v-chip>
                    <v-alert density="compact" variant="tonal" icon="mdi-account-edit"  class="pa-1">
                        <div style="white-space: pre-line">รายละเอียดผู้รับการประเมิน : {{ indicate.detail_eva ?? '-' }}</div>
                        <div class="mt-1">
                            ไฟล์เอกสาร:
                            <v-btn v-if="indicate.file_eva" rounded="circle" color="info" size="small" variant="tonal" icon="mdi-eye" @click="view(indicate.file_eva)"></v-btn>
                            <span v-else>-</span>
                        </div>
                    </v-alert>

                    <v-row>
                        <v-col cols="12" md="12" class="mt-4">
                            <v-select v-if="indicate.check_indicate === 'y'" label="ใส่คะแนน 1-4" v-model="indicate.score" variant="outlined" rounded="lg" :items="[1,2,3,4]"></v-select>
                            <v-text-field v-else label="ใส่คะแนน 1-4" v-model="indicate.score" type="number" min="1" variant="outlined" rounded="lg" @input="indicate.score > 4 ? indicate.score = 4 :null" ></v-text-field>
                        </v-col>
                    </v-row>
                    <v-divider v-if="Number(t) < topic.indicates.length - 1"></v-divider>
                </v-card-text>
            </v-card>

            <v-card elevation="4" rounded="xl" class="pa-3 mt-5">
                <v-textarea label="คำอธิบายเพิ่มเติม(ถ้ามี)" variant="outlined" v-model="detail_commit" rounded="lg" rows="2" auto-grow hide-details></v-textarea>
            </v-card>

            <div class="mt-4 text-center">
                <v-btn color="#007fff" prepend-icon="mdi-content-save" type="submit">บันทึกคะแนน </v-btn>
            </div>
        </v-form>
        <v-alert v-else-if="user.status_commit === 'y'" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert>
        <v-alert v-else-if="user.status_eva === 1" color="warning" type="warning" rounded="lg" variant="tonal" >ยังไม่ได้ประเมินตนเอง</v-alert>
        <!-- <v-alert v-else-if="user.status_eva === 2 ||user.status_eva === 3" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert> -->
        <v-alert v-else type="error" rounded="lg" variant="tonal" >ไม่มีแบบประเมิน</v-alert>
        <div class="mt-4 text-center" v-if="user.status_commit === 'y'">
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Committee/Check_confirm">ตรวจสอบคะแนน </v-btn>
        </div>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { commit, eva,api } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])
const id_eva = useRoute().params.id_eva
const detail_commit = ref('')

const view = (file:string)=>{
    const url = new URL(`/uploads/file_eva/${file}`,api).href
    window.open(url,'_blank')
}
const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${commit}/save/user/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${commit}/save/topic/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)


const saveScore = async()=>{
    const token = localStorage.getItem('token')
    const formData = new FormData()
    const allScore = topics.value.flatMap((t:any)=>
        t.indicates.map((i:any)=>{
            return{
                id_topic:t.id_topic,
                id_indicate:i.id_indicate,
                score:i.score,
            }
        })
    )
    if(allScore.some((s:any)=> !s.score)){
        alert('กรุณากรอกคะแนนให้สมบูรณ์')
        return
    }
    formData.append('scores',JSON.stringify(allScore))
    const detail_commitTo = detail_commit.value && detail_commit.value.trim()
    formData.append('detail_commit',detail_commitTo)
    try {
        const res= await axios.post(`${commit}/save/save/${id_eva}`,formData,{headers:{Authorization:`Bearer ${token}`}})
        if(res.status === 200 || res.status === 201){
            alert('ประเมินสำเร็จ')
            fetch()
        }
    } catch (error) {
        console.error('ERror post',error)
    }
}
</script>

<style scoped>

</style>