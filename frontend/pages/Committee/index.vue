<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="รายชื่อผู้รับการประเมินผล" subtitle="เลือกดูคะแนนการประเมินของผู้รับการประเมินผล" icon="mdi-magnify" color="#007fff"></page-header>
                        <v-card rounded="xl" elevation="3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-file-document"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">รายชื่อผู้รับการประเมินผล</div>
                                </div>
                                <!-- <v-text-field label="ค้นหา" v-model="search" prepend-inner-icon="mdi-magnify" variant="outlined" rounded="lg" class="ma-2"></v-text-field> -->
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">ชื่อ</th>
                                            <th class="text-center">นามสกุล</th>
                                            <th class="text-center">วันทีออกเอกสาร</th>
                                            <th class="text-center">สถานะการประเมิน</th>
                                            <th class="text-center">ตรวจสอบ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(items,index) in result" :key="items.id_eva">
                                            <td class="text-center">{{ index+1 }}</td>
                                            <td class="text-center">{{ items.fname }}</td>
                                            <td class="text-center">{{ items.lname }}</td>
                                            <td class="text-center">{{ formatDate(items.day_eva) }}</td>
                                            <td class="text-center">
                                                <v-btn class="ma-1" :color="bg(items.status_eva)" variant="tonal" size="small" :prepend-icon="icon(items.status_eva)">{{ items.status_eva === 1 ? 'รอการประเมินตนเอง':items.status_eva === 2 ? 'รอกรรมการประเมิน':'ประเมินสำเร็จ' }}</v-btn>
                                            </td>
                                            <td class="text-center"><v-btn class="ma-1" rounded="circle" color="info" variant="tonal" size="small" icon="mdi-magnify" @click="go(items.id_eva)"></v-btn></td>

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


const emailRegex = /^[^\s]+@[^\s]+\.[^\s]{2,}$/i


const token = import.meta.client ? localStorage.getItem('token'):null



const fetch = async()=>{
    try {
        const res = await axios.get(`${commit}/show`,{headers:{Authorization:`Bearer ${token}`}})
        result.value = res.data
    } catch (error) {
        console.error("error get",error);
        
    }
}
const result = ref([])


const go = (id_eva:number)=>{
    return navigateTo({path:`/Committee/Score_member/${id_eva}`})
}

const bg = (status:any)=>{
    if(status === 1)return 'error'
    if(status === 2)return 'warning'
    if(status === 3)return 'success'
}

const icon = (status:any)=>{
    if(status === 1)return 'mdi-close-circle'
    if(status === 2)return 'mdi-clock-alert'
    if(status === 3)return 'mdi-check-circle'
}

const formatDate = (dateStr:string)=>{
    if(!dateStr)return '-'
    const date = new Date(dateStr)
    return date.toLocaleDateString('th-TH')
}


onMounted(fetch)
</script>

<style scoped>

</style>