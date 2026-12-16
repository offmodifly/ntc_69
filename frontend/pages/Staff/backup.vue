<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="การสำรองข้อมูล" subtitle="สำรองข้อมูลทั้งหมดและส่งออกเป็นไฟล์ SQL" icon="mdi-database"></page-header>

                        <v-alert v-if="error" type="error" density="compact" variant="tonal" class="my-3">{{ error }}</v-alert>

                        <v-card rounded="xl" elevation="3" class="mt-3"> 
                            <v-card-title>
                                <div class="d-flex align-center">
                                    <v-avatar color="#647687" icon="mdi-database"></v-avatar>
                                    <div class="text-center text-title-large mx-2 font-weight-bold">สำรองข้อมูล</div>
                                </div>
                            </v-card-title>
                            <v-card-text>
                                <div class="d-flex align-center">
                                    <span>ตารางทั้งหมด: {{ tables.length }} | เลือกแล้ว: {{ selected.length }}</span>
                                    <v-spacer/>
                                    <v-btn variant="text" color="primary" @click="toggleAll">{{ allSelect ? 'ล้างการเลือก':'เลือกทั้งหมด' }}</v-btn>
                                    <v-btn variant="tonal" color="primary" prepend-icon="mdi-refresh" @click="loadTable">โหลดใหม่</v-btn>
                                </div>
                                <v-divider class="my-4"></v-divider>
                                <v-row>
                                    <v-col cols="12" md="6" v-for="t in tables" :key="t.name">
                                        <v-card rounded="lg" elevation="2" class="pa-2">
                                            <v-checkbox :label="t.name" :value="t.name" v-model="selected" color="primary" density="compact" hide-details></v-checkbox>
                                        </v-card>
                                        
                                    </v-col>
                                </v-row>
                                <v-divider class="my-4"></v-divider>
                                <v-btn color="primary" prepend-icon="mdi-download" :loading="loading" :disabled="selected.length === 0" @click="backup">สำรองข้อมูล</v-btn>
                            </v-card-text>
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

const error = ref('')
const tables = ref<{name:string}[]>([])
const selected = ref<string[]>([])
const loading =ref(false)
const allSelect = computed(()=> selected.value.length > 0 && selected.value.length === tables.value.length)
const toggleAll = ()=>{
    selected.value = allSelect.value ? [] : tables.value.map((t)=>(t.name))
}

const token = import.meta.client ? localStorage.getItem('token'):null

const backup = async()=>{
    loading.value = true
    error.value = ''
    try {
        const res = await axios.post(`${staff}/backup/save`,{tables:selected.value},{headers:{Authorization:`Bearer ${token}`},responseType:'blob'})
        const link = document.createElement('a')
        link.href = URL.createObjectURL(res.data)
        link.download = 'database-backup.sql'
        link.click()
        URL.revokeObjectURL(link.href)
    } catch (err:any) {
        console.error("Error save",err);
        error.value = 'สำรองข้อมูลไม่สำเร็จ'
    }finally{
        loading.value = false
    }
}

const loadTable = async()=>{
    try {
        const res = await axios.get(`${staff}/backup/show`,{headers:{Authorization:`Bearer ${token}`}})
        tables.value = res.data
        selected.value = []
    } catch (err:any) {
        console.error("error get",err);
        error.value = 'ไม่สามารถโหลดรายชื่อตารางได้'
    }
}


onMounted(loadTable)
</script>

<style scoped>

</style>