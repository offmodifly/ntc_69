<template>
    <v-container>
        <PageHeader title="แบบประเมินตนเอง" subtitle="ใส่คะแนนประเมิน 1-4 และแนบไฟล์ การประเมิน"  icon="mdi-clipboard-edit" color="#7d0c14"></PageHeader>

        <v-form v-if="user.status_eva === 1" @submit.prevent="saveScore">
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

                    <v-row>
                        <v-col cols="12" md="3">
                            <v-select v-if="indicate.check_indicate === 'y'" label="ใส่คะแนน 1-4" v-model="indicate.score" variant="outlined" rounded="lg" :items="[1,2,3,4]"></v-select>
                            <v-text-field v-else label="ใส่คะแนน 1-4" v-model="indicate.score" type="number" min="1" variant="outlined" rounded="lg" @input="indicate.score > 4 ? indicate.score = 4 :null" ></v-text-field>
                        </v-col>
                        <v-col cols="12" md="5">
                            <!-- วนลูปแสดงกล่องรายละเอียด ตามจำนวนใน details -->
                            <div v-for="detail,d in indicate.details" :key="d" class="d-flex align-center mb-2">
                                <v-textarea :label="`คำอธิบายเพิ่มเติม ${Number(d)+1} (ถ้ามี)`" variant="outlined" v-model="indicate.details[d]" rounded="lg" rows="1" auto-grow hide-details></v-textarea>
                                <v-btn v-if="indicate.details.length > 1" class="ml-2" icon="mdi-delete" color="error" size="small" variant="tonal" @click="delDetail(indicate,Number(d))"></v-btn>
                            </div>
                            <v-btn class="mb-4" prepend-icon="mdi-plus" color="primary" size="small" variant="tonal" @click="addDetail(indicate)">เพิ่มรายละเอียด</v-btn>
                        </v-col>
                        <v-col cols="12" md="4">
                            <v-file-input label="*** รองรับเฉพาะนามสกุลไฟล์ .PNG .JPG และ .PDF ***" v-model="indicate.file_eva" variant="outlined" rounded="lg" @change="onFilechange($event,topic.id_topic,indicate.id_indicate)" accept=".png,.jpg,.pdf" prepend-icon="" prepend-inner-icon="mdi-paperclip" ></v-file-input>
                        </v-col>
                    </v-row>
                    <v-divider v-if="Number(t) < topic.indicates.length - 1"></v-divider>
                </v-card-text>
            </v-card>

            <div class="mt-4 text-center">
                <v-btn color="#7d0c14" prepend-icon="mdi-content-save" type="submit">บันทึกคะแนน </v-btn>
            </div>
        </v-form>
        <!-- <v-alert v-else-if="user.status_eva === 1" color="warning" type="warning" rounded="lg" variant="tonal" >ยังไม่ได้ประเมินตนเอง</v-alert> -->
        <v-alert v-else-if="user.status_eva === 2 ||user.status_eva === 3" color="success" type="success" rounded="lg" variant="tonal" >ประเมินสำเร็จ</v-alert>
        <v-alert v-else type="error" rounded="lg" variant="tonal" >ไม่มีแบบประเมิน</v-alert>
        <div class="mt-4 text-center" v-if="user.status_eva === 2 ||user.status_eva === 3">
            <v-btn color="grey" prepend-icon="mdi-arrow-left" variant="outlined" to="/Evaluatee/Check_score">ตรวจสอบคะแนน </v-btn>
        </div>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { eva } from '~/API/base';

const user = ref<any>({})
const topics =ref<any>([])

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${eva}/selfeva/user`,{headers:{Authorization:`Bearer ${token}`}})
        user.value = res.data
        const res2 = await axios.get(`${eva}/selfeva/topic`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res2.data
        // ให้ทุกตัวบ่งชี้ มีกล่องรายละเอียดเริ่มต้น 1 กล่อง
        for(const topic of topics.value){
            for(const indicate of topic.indicates){
                indicate.details = ['']
            }
        }
    } catch (error) {
        console.error('Error Get',error)
    }
}
onMounted(fetch)

// กดปุ่ม + : เพิ่มกล่องว่าง 1 กล่อง
const addDetail = (indicate:any)=>{
    indicate.details.push('')
}

// กดปุ่มถังขยะ : ลบกล่องลำดับที่ d ออก 1 กล่อง
const delDetail = (indicate:any,d:number)=>{
    indicate.details.splice(d,1)
}

const fileMap = ref<Record<string,File>>({})
const onFilechange = (event:Event,id_topic:number,id_indicate:number)=>{
    const file =(event.target as HTMLInputElement)?.files?.[0]
    if(!file)return
    fileMap.value[`${id_topic}-${id_indicate}`] = file
}
const saveScore = async()=>{
    const token = localStorage.getItem('token')
    const formData = new FormData()
    const allScore = topics.value.flatMap((t:any)=>
        t.indicates.map((i:any)=>{
            const key = `${t.id_topic}-${i.id_indicate}`
            const file = fileMap.value[key]
            if(file)formData.append(`file_${key}`,file)
            return{
                id_topic:t.id_topic,
                id_indicate:i.id_indicate,
                score:i.score,
                // ตัดกล่องที่ว่างออก แล้วรวมทุกกล่องเป็นข้อความเดียว (ขึ้นบรรทัดใหม่ทีละกล่อง)
                detail_eva:i.details.filter((d:string)=> d.trim()).join('\n') || null,
                file_key:file ? `file_${key}` :null
            }
        })
    )
    if(allScore.some((s:any)=> !s.score)){
        alert('กรุณากรอกคะแนนให้สมบูรณ์')
        return
    }
    formData.append('scores',JSON.stringify(allScore))
    try {
        const res= await axios.post(`${eva}/selfeva/save`,formData,{headers:{Authorization:`Bearer ${token}`}})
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