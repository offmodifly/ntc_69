<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="สถานะการประเมินของผู้รับการประเมิน" subtitle="ตรวจสอบสถานะการประเมินของผู้รับการประเมิน" icon="mdi-progress-check"></page-header>

                        <v-card rounded="xl" elevation="3" class="mt-3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-progress-check"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">สถานะการประเมินของผู้รับการประเมิน</div>
                                </div>
                                <v-text-field label="ค้นหา" v-model="search" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" class="ma-2"></v-text-field>
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">ผู้รับการประเมินผล</th>
                                            <th class="text-center">รอบการประเมิน</th>
                                            <th class="text-center">วันที่ออกแบบประเมิน</th>
                                            <th class="text-center">สถานะการประเมิน</th>
                                            <!-- <th class="text-center">รายละเอียด</th> -->
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(items,index) in result" :key="items.id_eva">
                                            <td class="text-center">{{ index+1 }}</td>
                                            <td class="text-center">{{ items.fname }} {{ items.lname }}</td>
                                            <td class="text-center">รอบการประเมินที่:{{ items.round_sys }} /  ปี: {{ items.year_sys }}</td>
                                            <td class="text-center">{{ formatDate(items.day_eva) }}</td>
                                            <td class="text-center"><v-btn class="ma-1" :color="bg(items.status_eva)" variant="tonal" size="small" :prepend-icon="icon(items.status_eva)">{{ items.status_eva === 1 ? 'รอการประเมินตนเอง':items.status_eva === 2 ? 'รอกรรมการประเมิน':'ประเมินสำเร็จ' }}</v-btn></td>
                                            <!-- <td class="text-center">
                                                <center>
                                                    <v-btn class="ma-1" rounded="circle" color="info" variant="tonal" size="small" icon="mdi-magnify" @click="go(items.id_eva)"></v-btn>
                                                </center>
                                            </td> -->
                                        </tr>
                                        <tr>
                                            <td class="text-body-medium text-medium-emphasis text-center" colspan="12" v-if="result.length === 0">ไม่พบข้อมูล</td>
                                        </tr>
                                    </tbody>
                                </v-table>
                        </v-card>
                    </v-col>
                </v-row>
            </v-container>
        </v-main>
    </v-app>
</template>

<script setup lang="ts">
import axios from 'axios'
import { api, staff } from '~/API/base'

const error = ref<Record<string,string>>({})
const pic_user = ref<File | null>(null)
const search = ref('')
const dataResult = ref([])
const eva = ref([])
const round = ref([])
const danger = ref('')
const form = ref({
    id_eva:null,
    id_member:'',
    id_sys:'',
    day_eva:''
})

const reset = ()=>{
    form.value ={
        id_eva:null,
        id_member:'',
        id_sys:'',
        day_eva:''
    }
}

const emailRegex = /^[^\s]+@[^\s]+\.[^\s]{2,}$/i

function validate(){
    const f = form.value
    error.value = {}

    if(!f.id_member)error.value.id_member = 'กรุณาเลือกผู้รับการประเมินผล'
    if(!f.id_sys)error.value.id_sys = 'กรุณาเลือกรอบการประเมิน'
    if(!f.day_eva)error.value.day_eva = 'กรุณากรอกวันที่ออกแบบประเมิน'
    
    return Object.keys(error.value).length === 0
}

const token = import.meta.client ? localStorage.getItem('token'):null

const saveMember = async()=>{
    if(!validate())return
    const f = form.value
    try {
        f.id_eva 
        ? await axios.put(`${staff}/eva/update/${f.id_eva}`,f,{headers:{Authorization:`Bearer ${token}`}})
        : await axios.post(`${staff}/eva/save`,f,{headers:{Authorization:`Bearer ${token}`}})
        alert('ดำเนินการสำเร็จ')
        await fetch()
        await reset()
    } catch (err:any) {
        console.error("Error save",err);
        danger.value = err.response?.data?.message || 'จัดการข้อมูลไม่สำเร็จ'
    }
}

const fetch = async()=>{
    try {
        const res = await axios.get(`${staff}/eva/show`,{headers:{Authorization:`Bearer ${token}`}})
        dataResult.value = res.data
        const res2 = await axios.get(`${staff}/system/showY`,{headers:{Authorization:`Bearer ${token}`}})
        round.value = res2.data
        const res3 = await axios.get(`${staff}/member/showE`,{headers:{Authorization:`Bearer ${token}`}})
        eva.value = res3.data
    } catch (error) {
        console.error("error get",error);
        
    }
}
const result = computed(()=>{
    if(!search.value)return dataResult.value
    const s = search.value.toLowerCase()

    return dataResult.value.filter((item:any)=>{
        return(
            item.fname.toLowerCase().includes(s) ||
            item.lname.toLowerCase().includes(s)
        )
    })
})

const edit = async(item:any)=>{
    form.value = {...item}
}

const del = async(id_eva:number)=>{
    if(!confirm('ต้องการลบข้อมูลชุดนี้ใช่หรือไม่'))return
    try {
        await axios.delete(`${staff}/eva/delete/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        await fetch()
        await reset()
    } catch (error) {
        console.error("error delete",error);
        
    }
}

const go = (id_eva)=>{
    navigateTo({path:`/Staff/commit-eva-${id_eva}`})
}

const formatDate = (dateStr:string)=>{
    if(!dateStr)return '-'
    const date = new Date(dateStr)
    return date.toLocaleDateString('th-TH')
}

const bg = (status)=>{
    if(status === 1)return 'error'
    if(status === 2)return 'warning'
    if(status === 3)return 'success'
}

const icon = (status)=>{
    if(status === 1)return 'mdi-close-circle'
    if(status === 2)return 'mdi-clock-alert'
    if(status === 3)return 'mdi-check-circle'
}

onMounted(fetch)
</script>

<style scoped>

</style>