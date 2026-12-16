<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="ยืนยันการประเมิน" subtitle="แนบลายเซ็นของท่านเพื่อยืนยันการประเมิน" icon="mdi-file-document" color="#007fff"></page-header>

                        <!-- <v-alert v-if="danger" type="error" density="compact" variant="tonal" class="my-3">{{ danger }}</v-alert> -->

                        <v-card v-if="!result.signature" rounded="xl" elevation="3"> 
                            <v-card-title>
                                <div class="d-flex align-center">
                                    <v-avatar color="#647687" icon="mdi-plus"></v-avatar>
                                    <div class="text-center text-title-large mx-2">เพิ่มเอกสารลายเซ็น</div>
                                </div>
                            </v-card-title>
                            <v-card-text>
                                <v-form class="mt-3" @submit.prevent="saveMember">
                                    <v-row>

                                        <!-- <v-col cols="12" md="6">
                                            <v-text-field label="ชื่อเอกสาร" v-model="name_doc" :error-messages="error.name_doc" rounded="lg" variant="outlined"></v-text-field>
                                        </v-col> -->
                                        <v-col cols="12" md="12">
                                            <v-file-input label="เอกสาร" v-model="file" :error-messages="error.file" rounded="lg" variant="outlined" accept=".png , .jpg" hint="รองรับเฉพาะไฟล์ PNG หรือ JPG ขนาดไม่เกิน 10MB" persistent-hint></v-file-input>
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
                        <v-card v-else rounded="xl" elevation="3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-file-document"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">ลายเซ็นที่ได้ทำการแนบ</div>
                                </div>
                                <!-- <v-text-field label="ค้นหา" v-model="search" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" class="ma-2"></v-text-field> -->
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">ชื่อเอกสาร</th>
                                            <th class="text-center">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr >
                                            <td class="text-center">{{ 1 }}</td>
                                            <td class="text-center">{{ result.signature}}</td>
                                            <td class="text-center">
                                                <center>
                                                    <v-btn class="ma-1" rounded="circle" color="info" variant="tonal" size="small" icon="mdi-magnify" @click="view(result.signature)"></v-btn>
                                                    <v-btn class="ma-1" rounded="circle" color="error" variant="tonal" size="small" icon="mdi-delete" @click="del()"></v-btn>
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
import { api, commit, staff } from '~/API/base'

const error = ref<Record<string,string>>({})
const file = ref<File | null>(null)



function validate(){
    const maxSize = 10*1024*1024
    error.value = {}

    if(!file.value)error.value.file = 'กรุณาเลือกไฟล์เอกสาร'
    if(file.value?.size > maxSize)error.value.file = 'ไฟล์มีขนาดเกิน 10MB'
    
    return Object.keys(error.value).length === 0
}
const id_eva = useRoute().params.id_eva
const token = import.meta.client ? localStorage.getItem('token'):null

const saveMember = async()=>{
    if(!validate())return
    const formdata = new FormData
    formdata.append('file',file.value!)
    try {
        await axios.post(`${commit}/signature/save/${id_eva}`,formdata,{headers:{Authorization:`Bearer ${token}`}})
        alert('ดำเนินการสำเร็จ')
        await fetch()
    } catch (err:any) {
        console.error("Error save",err);
    }
}

const fetch = async()=>{
    try {
        const res = await axios.get(`${commit}/signature/show/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        result.value = res.data
    } catch (error) {
        console.error("error get",error);
        
    }
}
const result = ref([])

const del = async()=>{
    if(!confirm('ต้องการลบข้อมูลชุดนี้ใช่หรือไม่'))return
    try {
        await axios.delete(`${commit}/signature/delete/${id_eva}`,{headers:{Authorization:`Bearer ${token}`}})
        await fetch()
    } catch (error) {
        console.error("error delete",error);
        
    }
}

const view = (filename:string)=>{
    const url = new URL(`/uploads/signature/${filename}`,api).href
    window.open(url,'_blank')
}

onMounted(fetch)
</script>

<style scoped>

</style>