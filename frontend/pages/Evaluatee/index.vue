<template>
    <v-container>
        <PageHeader title="หน้าหลักผู้รับการประเมินผล" subtitle="แสดงข้อมูลเชิงสถิติและรอบการประเมิน" icon="mdi-view-dashboard" color="#7d0c14"></PageHeader>

        <v-row>
            <v-col cols="12" md="4" v-for="(b,i) in box" :key="b">
                <v-card :color="cards[i]?.color" elevation="4" rounded="xl" variant="tonal" class="pa-4" >
                    <div class="d-flex align-center">
                        <v-avatar :color="cards[i]?.color" size="56"  class="me-4">
                            <v-icon :icon="cards[i]?.icon" size="32" ></v-icon>
                        </v-avatar>
                        <div>
                            <div class="text-body-medium">{{ b.title }}</div>
                            <div class="text-title-large font-weight-bold">{{ b.value }}</div>
                        </div>
                    </div>
                </v-card>
            </v-col>
        </v-row>

        <v-card elevation="4" rounded="xl" class="mt-3">
            <v-card-title class="pa-4">
                <v-icon icon="mdi-calendar-check" color="error"></v-icon>
                รอบการประเมินทั้งหมด
            </v-card-title>
            <v-table hover>
                <thead>
                    <tr>
                        <th class="text-center">ลำดับ</th>
                        <th class="text-center">รอบที่</th>
                        <th class="text-center">สถานะ</th>
                        <th class="text-center">ปีการประเมิน</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="items,index in result" :key="result.id_eva">
                        <td class="text-center">{{ Number(index)+1 }}</td>
                        <td class="text-center">{{ items.round_sys }}</td>
                        <td class="text-center">
                            <v-btn class="ma-1" :color="bg(items.status_eva)" variant="tonal" size="small" :prepend-icon="icon(items.status_eva)">{{ items.status_eva === 1 ? 'รอการประเมินตนเอง':items.status_eva === 2 ? 'รอกรรมการประเมิน':'ประเมินสำเร็จ' }}</v-btn>
                        </td>
                        <td class="text-center">{{ items.year_sys }}</td>
                    </tr>
                </tbody>
            </v-table>
        </v-card>
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api,eva } from '~/API/base';

const box = ref([])
const result =  ref([])

const cards = [
    {color:'blue',icon:'mdi-file-document-multiple'},
    {color:'warning',icon:'mdi-clock-check'},
    {color:'error',icon:'mdi-file-document-alert'},
]

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${api}/dash/eva`,{headers:{Authorization:`Bearer ${token}`}})
        box.value =res.data.box
        const res2 = await axios.get(`${eva}/table/`,{headers:{Authorization:`Bearer ${token}`}})
        result.value =res2.data
    } catch (error) {
        console.error('Errror get',error)
    }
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