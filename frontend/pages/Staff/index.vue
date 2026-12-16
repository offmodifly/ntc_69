<template>
    <v-container>
        <PageHeader title="หน้าหลักฝ่ายบุคลากร" subtitle="แสดงข้อมูลเชิงสถิติของการประเมิน" icon="mdi-view-dashboard"></PageHeader>

        <v-row>
            <v-col cols="12" md="4" v-for="b in box" :key="b">
                <v-card :color="b.color" elevation="4" rounded="xl" variant="tonal" class="pa-4" >
                    <div class="d-flex align-center">
                        <v-avatar :color="b.color" size="56"  class="me-4">
                            <v-icon :icon="b.icon" size="32" ></v-icon>
                        </v-avatar>
                        <div>
                            <div class="text-body-medium">{{ b.title }}</div>
                            <div class="text-title-large font-weight-bold">{{ b.value }}</div>
                        </div>
                    </div>
                </v-card>
            </v-col>
        </v-row>
        <v-row>
            <v-col cols="12" md="4" v-for="b in box2" :key="b">
                <v-card :color="b.color" elevation="4" rounded="xl" variant="tonal" class="pa-4" >
                    <div class="d-flex align-center">
                        <v-avatar :color="b.color" size="56"  class="me-4">
                            <v-icon :icon="b.icon" size="32" ></v-icon>
                        </v-avatar>
                        <div>
                            <div class="text-body-medium">{{ b.title }}</div>
                            <div class="text-title-large font-weight-bold">{{ b.value }}</div>
                        </div>
                    </div>
                </v-card>
            </v-col>
        </v-row>

        <v-row>
            <v-col cols="12" md="6">
                <v-card rounded="xl" elevation="3" class="mt-4 pa-4">
                    <div class="d-flex justify-center text-title-large font-weight-bold">กราฟแสดงสถิติสมาชิก</div>
                    <v-divider class="my-4" thickness="2"></v-divider>
                    <v-row justify="center" align="center" class="ga-5">
                        <v-col cols="12" md="6">
                            <center>
                                <div class="d-flex justify-end">
                                    <v-pie 
                                        :gap="4"
                                        hide-slice
                                        :inner-cut="79"
                                        animation
                                        :size="300"
                                        tooltip
                                        reveal
                                        :items="chart"
                                    />
                                </div>
                            </center>
                        </v-col>
                        <v-col cols="12" md="6" >
                            <div v-for="c in chart" :key="c.key" class="d-flex align-center ga-2 ma-2 px-3 py-1 rounded-pill border legend-item ">
                                <v-avatar :color="c.color" size="20"></v-avatar>
                                <span>{{ c.title }}</span>
                            </div>
                        </v-col>
                    </v-row>
                    <v-row justify="center" class="ga-0">
                        
                    </v-row>
                </v-card>
            </v-col>
            <v-col cols="12" md="6">
                <v-card rounded="xl" elevation="3" class="mt-4 pa-4">
                    <div class="d-flex justify-center text-title-large font-weight-bold">กราฟแสดงสถิติแบบประเมิน</div>
                    <v-divider class="my-4" thickness="2"></v-divider>
                    <v-row justify="center" align="center" class="ga-5">
                        <v-col cols="12" md="6">
                            <center>
                                <div class="d-flex justify-end">
                                    <v-pie 
                                        :gap="1"
                                        hide-slice
                                        animation
                                        :size="300"
                                        tooltip
                                        reveal
                                        :items="chart2"
                                    />
                                </div>
                            </center>
                        </v-col>
                        <v-col cols="12" md="6" >
                            <div v-for="c in chart2" :key="c.key" class="d-flex align-center ga-2 ma-2 px-3 py-1 rounded-pill border legend-item ">
                                <v-avatar :color="c.color" size="20"></v-avatar>
                                <span>{{ c.title }}</span>
                            </div>
                        </v-col>
                    </v-row>
                    <v-row justify="center" class="ga-0">
                        
                    </v-row>
                </v-card>
            </v-col>
        </v-row>
        
    </v-container>
</template>

<script setup lang="ts">
import axios from 'axios';
import { api,eva, staff } from '~/API/base';

const box = ref([])
const box2 = ref([])
const result =  ref([])
const chart = ref([])
const chart2 = ref([])

// const items = [
//     { key: 1, title: "Yes", value: 45, color: "#1687b8" },
//     { key: 2, title: "No", value: 40, color: "#9acc64" },
//     { key: 3, title: "Maybe", value: 15, color: "#f39a38" },
// ]

const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${api}/dash/staff`,{headers:{Authorization:`Bearer ${token}`}})
        box.value =res.data.box
        box2.value =res.data.box2
        chart.value = res.data.chart
        chart2.value = res.data.chart2
        const res2 = await axios.get(`${staff}/eva/show`,{headers:{Authorization:`Bearer ${token}`}})
        result.value =res2.data
    } catch (error) {
        console.error('Errror get',error)
    }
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