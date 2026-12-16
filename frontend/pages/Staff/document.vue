<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="เอกสารหรือคู่มือการประเมิน" subtitle="จัดการข้อมูลของเอกสารหรือคู่มือการประเมิน" icon="mdi-file-document"></page-header>

                        <v-alert v-if="danger" type="error" density="compact" variant="tonal" class="my-3">{{ danger }}</v-alert>

                        <v-card rounded="xl" elevation="3" class="mt-3"> 
                            <v-card-title>
                                <div class="d-flex align-center">
                                    <v-avatar color="#647687" icon="mdi-plus"></v-avatar>
                                    <div class="text-center text-title-large mx-2 font-weight-bold">เพิ่มเอกสารการประเมิน</div>
                                </div>
                            </v-card-title>
                            <v-card-text>
                                <v-form class="mt-3" @submit.prevent="saveMember">
                                    <v-row>

                                        <v-col cols="12" md="6">
                                            <v-text-field label="ชื่อเอกสาร" v-model="name_doc" :error-messages="error.name_doc" rounded="lg" variant="outlined"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-file-input label="เอกสาร" v-model="file" :error-messages="error.file" rounded="lg" variant="outlined" accept=".pdf , .docx" hint="รองรับเฉพาะไฟล์ PDF หรือ DOCX ขนาดไม่เกิน 10MB" persistent-hint></v-file-input>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="12" md="12">
                                            <center>
                                                <v-btn class="text-center ma-2" color="primary" prepend-icon="mdi-content-save" type="submit">บันทึก</v-btn>
                                                <v-btn class="text-center ma-2" color="error" prepend-icon="mdi-close" variant="tonal" @click="reset()">ยกเลิก</v-btn>
                                            </center>
                                        </v-col>
                                    </v-row> 
                                </v-form>
                            </v-card-text>
                        </v-card>
                        <v-card rounded="xl" elevation="3" class="mt-3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-file-document"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">เอกสารหรือคู่มือการประเมิน</div>
                                </div>
                                <v-text-field label="ค้นหา" v-model="search" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" class="ma-2"></v-text-field>
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">ชื่อเอกสาร</th>
                                            <th class="text-center">วันทีออกเอกสาร</th>
                                            <th class="text-center">เอกสาร</th>
                                            <th class="text-center">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(items,index) in result" :key="items.id_eva">
                                            <td class="text-center">{{ index+1 }}</td>
                                            <td class="text-center">{{ items.name_doc }}</td>
                                            <td class="text-center">{{ formatDate(items.day_doc) }}</td>
                                            <td class="text-center"><v-btn class="ma-1" rounded="circle" color="info" variant="tonal" size="small" icon="mdi-magnify" @click="view(items.file)"></v-btn></td>
                                            <td class="text-center">
                                                <center>
                                                    <v-btn class="ma-1" rounded="circle" color="error" variant="tonal" size="small" icon="mdi-delete" @click="del(items.id_doc)"></v-btn>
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
const file = ref<File | null>(null)
const search = ref('')
const dataResult = ref([])
const danger = ref('')
const name_doc = ref('')

const reset = ()=>{
    name_doc.value = ''
    file.value = null
}

const emailRegex = /^[^\s]+@[^\s]+\.[^\s]{2,}$/i

function validate(){
    const maxSize = 10*1024*1024
    error.value = {}

    if(!name_doc.value.trim())error.value.name_doc = 'กรุณากรอกชื่อเอกสาร'
    if(!file.value)error.value.file = 'กรุณาเลือกไฟล์เอกสาร'
    if(file.value?.size > maxSize)error.value.file = 'ไฟล์มีขนาดเกิน 10MB'
    
    return Object.keys(error.value).length === 0
}

const token = import.meta.client ? localStorage.getItem('token'):null

const saveMember = async()=>{
    if(!validate())return
    const formdata = new FormData
    formdata.append('name_doc',name_doc.value)
    formdata.append('file',file.value!)
    try {
        await axios.post(`${staff}/doc/save`,formdata,{headers:{Authorization:`Bearer ${token}`}})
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
        const res = await axios.get(`${staff}/doc/show`,{headers:{Authorization:`Bearer ${token}`}})
        dataResult.value = res.data
    } catch (error) {
        console.error("error get",error);
        
    }
}
const result = computed(()=>{
    if(!search.value)return dataResult.value
    const s = search.value.toLowerCase()

    return dataResult.value.filter((item:any)=>{
        return(
            item.name_doc.toLowerCase().includes(s)
        )
    })
})

const del = async(id_doc:number)=>{
    if(!confirm('ต้องการลบข้อมูลชุดนี้ใช่หรือไม่'))return
    try {
        await axios.delete(`${staff}/doc/delete/${id_doc}`,{headers:{Authorization:`Bearer ${token}`}})
        await fetch()
        await reset()
    } catch (error) {
        console.error("error delete",error);
        
    }
}

const view = (filename:string)=>{
    const url = new URL(`/uploads/document/${filename}`,api).href
    window.open(url,'_blank')
}


const formatDate = (dateStr:string)=>{
    if(!dateStr)return '-'
    const date = new Date(dateStr)
    return date.toLocaleDateString('th-TH')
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