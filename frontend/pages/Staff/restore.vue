<template>
    <v-app>
        <v-main >
            <v-container>
                <v-row >
                    <v-col cols="12" md="12">
                        <page-header title="การกู้คืนข้อมูล" subtitle="กู้คืนข้อมูลจากไฟล์ SQL ที่สำรองไว้" icon="mdi-database-refresh"></page-header>

                        <v-alert v-if="error" type="error" density="compact" variant="tonal" class="my-3">{{ error }}</v-alert>
                        <v-alert v-if="success" type="success" density="compact" variant="tonal" class="my-3">{{ success }}</v-alert>

                        <v-card rounded="xl" elevation="3" class="mt-3">
                            <v-card-title>
                                <div class="d-flex align-center">
                                    <v-avatar color="#647687" icon="mdi-database-refresh"></v-avatar>
                                    <div class="text-center text-title-large mx-2 font-weight-bold">กู้คืนข้อมูล</div>
                                </div>
                            </v-card-title>
                            <v-card-text>
                                <v-alert type="warning" variant="tonal" rounded="lg" class="mb-4">ข้อมูลปัจจุบันจะถูกแทนที่ด้วยข้อมูลในไฟล์ และย้อนกลับไม่ได้ ควรสำรองข้อมูลก่อนทุกครั้ง</v-alert>
                                <v-file-input label="เลือกไฟล์ database-backup.sql" v-model="file" accept=".sql" variant="outlined" rounded="lg" prepend-icon="" prepend-inner-icon="mdi-paperclip"></v-file-input>
                                <v-btn color="error" prepend-icon="mdi-database-refresh" :loading="loading" :disabled="!file" @click="restore">กู้คืนข้อมูล</v-btn>
                                <v-btn class="ml-2" color="primary" variant="tonal" prepend-icon="mdi-download" to="/Staff/Backup">ไปหน้าสำรองข้อมูล</v-btn>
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
import { staff } from '~/API/base'

const error = ref('')
const success = ref('')
const loading = ref(false)
const file = ref<File | null>(null)   // ไฟล์ .sql ที่เลือก

const token = import.meta.client ? localStorage.getItem('token'):null

const restore = async()=>{
    error.value = ''
    success.value = ''

    // 1. เช็คว่าเลือกไฟล์แล้ว และถามยืนยันก่อน
    if(!file.value)return
    if(!confirm('ข้อมูลปัจจุบันจะถูกแทนที่ ต้องการกู้คืนใช่หรือไม่'))return

    // 2. ส่งไฟล์ไปที่ backend
    const formData = new FormData()
    formData.append('file',file.value)
    loading.value = true
    try {
        await axios.post(`${staff}/backup/restore`,formData,{headers:{Authorization:`Bearer ${token}`}})
        success.value = 'กู้คืนข้อมูลสำเร็จ'
        file.value = null
    } catch (err:any) {
        console.error("Error restore",err);
        error.value = err.response?.data?.message || 'กู้คืนข้อมูลไม่สำเร็จ'
    }finally{
        loading.value = false
    }
}
</script>

<style scoped>

</style>
