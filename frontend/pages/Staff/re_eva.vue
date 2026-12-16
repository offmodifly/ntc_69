<template>
    <v-app>
        <v-main >
            <v-container class="print-full">
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="รายงานผู้รับการประเมิน" subtitle="รายงานผลรายชื่อผู้รับการประเมิน" icon="mdi-account-school"></page-header>

                        <v-card rounded="xl" elevation="3" class="mt-3">
                                <div class="d-flex align-center ma-2">
                                    <v-icon icon="mdi-account-school"></v-icon>
                                    <div class="text-title-large font-weight-bold mx-2">ผู้รับการประเมินผล</div>
                                </div>
                                <v-table hover>
                                    <thead>
                                        <tr>
                                            <th class="text-center">ลำดับ</th>
                                            <th class="text-center">ชื่อ-สกุล</th>
                                            <th class="text-center">อีเมล</th>
                                            <th class="text-center">ชื่อผู้ใช้งาน</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(items,index) in result" :key="items.id_member">
                                            <td class="text-center">{{ index+1 }}</td>
                                            <td class="text-center">{{ items.fname }} {{ items.lname }}</td>
                                            <td class="text-center">{{ items.email }}</td>
                                            <td class="text-center">{{ items.username }}</td>
                                        </tr>
                                        <tr>
                                            <td class="text-body-medium text-medium-emphasis text-center" colspan="12" v-if="result.length === 0">ไม่พบข้อมูล</td>
                                        </tr>
                                    </tbody>
                                </v-table>
                        </v-card>
                        <v-card rounded="lg" elevation="3" color="error" variant="tonal" class="pa-4 mt-4">
                            <div class="d-flex align-center text-right" style="justify-content: end;">
                                <v-icon icon="mdi-account-school"></v-icon>
                                <div class=" font-weight-bold mx-2">ผู้รับการประเมินทั้งหมด: {{ result.length }} คน</div>
                            </div>
                        </v-card>
                    </v-col>
                </v-row>
                <div class="d-flex no-p mt-3 align-center justify-center">
                    <center>
                        <v-btn class="text-center ma-2" color="warning" prepend-icon="mdi-printer" variant="tonal" @click="print()">พิมพ์</v-btn>
                        <v-btn class="text-center ma-2" color="#647687" prepend-icon="mdi-arrow-left" variant="outlined" to="/Staff/report">ย้อนกลับ</v-btn>
                    </center>
                </div>
            </v-container>
        </v-main>
    </v-app>
</template>

<script setup lang="ts">
import axios from 'axios'
import { api, staff } from '~/API/base'

const error = ref<Record<string,string>>({})
const pic_user = ref<File | null>(null)
const typeR = ['ฝ่ายบุคลากร','ผู้รับการประเมินผล','กรรมการประเมิน']
const show = ref(false)
const search = ref('')
const result = ref([])
const danger = ref('')


const token = import.meta.client ? localStorage.getItem('token'):null



const fetch = async()=>{
    try {
        const res = await axios.get(`${staff}/member/showE`,{headers:{Authorization:`Bearer ${token}`}})
        result.value = res.data
    } catch (error) {
        console.error("error get",error);
        
    }
}


const print = ()=>{
    window.print()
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