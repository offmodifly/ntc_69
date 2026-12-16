<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="จัดการตัวชี้วัดการประเมิน" subtitle="จัดการข้อมูลของตัวชี้วัดการประเมิน" icon="mdi-chart-box-outline"></page-header>

                        <v-alert v-if="danger" type="error" density="compact" variant="tonal" class="my-3">{{ danger }}</v-alert>

                        <v-card rounded="xl" elevation="3" class="mt-3"> 
                            <v-card-title>
                                <div class="d-flex align-center">
                                    <v-avatar color="#647687" :icon="form.id_indicate ? 'mdi-pencil':'mdi-plus'"></v-avatar>
                                    <div class="text-center text-title-large mx-2 font-weight-bold">{{form.id_indicate ? 'แก้ไขตัวชี้วัดการประเมิน':'เพิ่มตัวชี้วัดการประเมิน'}}</div>
                                </div>
                            </v-card-title>
                            <v-card-text>
                                <v-form class="mt-3" @submit.prevent="saveMember">
                                    <v-row>
                                        <v-col cols="12" md="6">
                                            <v-select label="หัวข้อการประเมิน" v-model="form.id_topic" :error-messages="error.id_topic" rounded="lg" variant="outlined" :items="topics.map((t)=>({title:t.name_topic,value:t.id_topic}))"></v-select>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="ชื่อตัวชี้วัดการประเมิน" v-model="form.name_indicate" :error-messages="error.name_indicate" rounded="lg" variant="outlined"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="12">
                                            <v-textarea label="รายละเอียดตัวชี้วัด" v-model="form.detail_indicate" :error-messages="error.detail_indicate" rounded="lg" variant="outlined" rows></v-textarea>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-select label="น้ำหนักคะแนน" v-model="form.point_indicate" :error-messages="error.point_indicate" rounded="lg" variant="outlined" :items="[1,2,3,4,5]"></v-select>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-select label="ประเภทตัวเลือก" v-model="form.check_indicate" :error-messages="error.check_indicate" rounded="lg" variant="outlined" :items="[{title:'มี',value:'y'},{title:'ไม่มี',value:'n'}]"></v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="12" md="12">
                                            <center>
                                                <v-btn class="text-center ma-2" color="primary" prepend-icon="mdi-content-save" type="submit">{{form.id_indicate ? 'อัปเดต':'บันทึก'}}</v-btn>
                                                <v-btn class="text-center ma-2" color="error" prepend-icon="mdi-close" variant="tonal" @click="reset()">ยกเลิก</v-btn>
                                            </center>
                                        </v-col>
                                    </v-row> 
                                </v-form>
                            </v-card-text>
                        </v-card>
                        <v-card rounded="xl" elevation="3" class="mt-3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-chart-box-outline"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">ตัวชี้วัดการประเมิน</div>
                                </div>
                                <v-text-field label="ค้นหา" v-model="search" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" class="ma-2"></v-text-field>
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">หัวข้อการประเมิน</th>
                                            <th class="text-center">ชื่อตัวชี้วัดการประเมิน</th>
                                            <th class="text-center">รายละเอียดตัวชี้วัด</th>
                                            <th class="text-center">น้ำหนักคะแนน</th>
                                            <th class="text-center">ประเภทตัวเลือก</th>
                                            <th class="text-center">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(items,index) in result" :key="items.id_indicate">
                                            <td class="text-center">{{ index+1 }}</td>
                                            <td class="text-center">{{ items.name_topic }}</td>
                                            <td class="text-center">{{ items.name_indicate }}</td>
                                            <td class="text-center">{{ items.detail_indicate || '-' }}</td>
                                            <td class="text-center">{{ items.point_indicate }}</td>
                                            <td class="text-center">{{ items.check_indicate === 'y' ? 'มี (ตัวเลือกแบบ select)':'ไม่มี (ผู้ใช้ทำการกรอกข้อมูลเอง)' }}</td>
                                            <td class="text-center">
                                                <center>
                                                    <v-btn class="ma-1" rounded="circle" color="warning" variant="tonal" size="small" icon="mdi-pencil" @click="edit(items)"></v-btn>
                                                    <v-btn class="ma-1" rounded="circle" color="error" variant="tonal" size="small" icon="mdi-delete" @click="del(items.id_indicate)"></v-btn>
                                                </center>
                                            </td>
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
const topics = ref([])
const danger = ref('')
const form = ref({
    id_indicate:null,
    id_topic:'',
    name_indicate:'',
    detail_indicate:'',
    point_indicate:'',
    check_indicate:''
})

const reset = ()=>{
    form.value ={
        id_indicate:null,
        id_topic:'',
        name_indicate:'',
        detail_indicate:'',
        point_indicate:'',
        check_indicate:''
    }
}

const emailRegex = /^[^\s]+@[^\s]+\.[^\s]{2,}$/i

function validate(){
    const f = form.value
    error.value = {}

    if(!f.id_topic)error.value.id_topic = 'กรุณาเลือกหัวข้อการประเมิน'
    if(!f.name_indicate.trim())error.value.name_indicate = 'กรุณากรอกชื่อตัวชี้วัด'
    if(!f.point_indicate)error.value.point_indicate = 'กรุณาเลือกน้ำหนักคะแนน'
    if(!f.check_indicate)error.value.check_indicate = 'กรุณาเลือกประเภทตัวเลือก'
    
    return Object.keys(error.value).length === 0
}

const token = import.meta.client ? localStorage.getItem('token'):null

const saveMember = async()=>{
    if(!validate())return
    const f = form.value
    try {
        f.id_indicate 
        ? await axios.put(`${staff}/indicate/update/${f.id_indicate}`,f,{headers:{Authorization:`Bearer ${token}`}})
        : await axios.post(`${staff}/indicate/save`,f,{headers:{Authorization:`Bearer ${token}`}})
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
        const res = await axios.get(`${staff}/topic/show`,{headers:{Authorization:`Bearer ${token}`}})
        topics.value = res.data
        const res2 = await axios.get(`${staff}/indicate/show`,{headers:{Authorization:`Bearer ${token}`}})
        dataResult.value = res2.data
    } catch (error) {
        console.error("error get",error);
        
    }
}
const result = computed(()=>{
    if(!search.value)return dataResult.value
    const s = search.value.toLowerCase()

    return dataResult.value.filter((item:any)=>{
        return(
            item.name_indicate.toLowerCase().includes(s)
        )
    })
})

const edit = async(item:any)=>{
    form.value = {...item}
}

const del = async(id_indicate:number)=>{
    if(!confirm('ต้องการลบข้อมูลชุดนี้ใช่หรือไม่'))return
    try {
        await axios.delete(`${staff}/indicate/delete/${id_indicate}`,{headers:{Authorization:`Bearer ${token}`}})
        await fetch()
        await reset()
    } catch (error) {
        console.error("error delete",error);
        
    }
}

const bg = (status)=>{
    if(status === 'n')return 'error'
    if(status === 'y')return 'success'
}

const icon = (status)=>{
    if(status === 'n')return 'mdi-close-circle'
    if(status === 'y')return 'mdi-check-circle'
}

onMounted(fetch)
</script>

<style scoped>

</style>