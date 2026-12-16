<template>
    <v-app>
            <v-container>
                <v-row align="center" justify="center">
                    <v-col cols="12" md="12">
                        <PageHeader title="แก้ไขข้อมูลส่วนตัว" subtitle="แก้ไขข้อมูลส่วนตัวของตนเอง"  icon="mdi-pencil" color="#7d0c14"></PageHeader>
                        <v-card rounded="xl" elevation="3" class="mt-3">
                            <v-card-title>
                                <h1 class="font-weight-bold text-center">แก้ไขข้อมูลส่วนตัว</h1>
                            </v-card-title>
                            <v-card-text>
                                <v-form class="mt-3" @submit.prevent="saveMember">
                                    <v-row>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="ชื่อ" v-model="form.fname" :error-messages="error.fname" rounded="lg" variant="outlined"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="นามสกุล" v-model="form.lname" :error-messages="error.lname" rounded="lg" variant="outlined"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="อีเมล" v-model="form.email" :error-messages="error.email" rounded="lg" variant="outlined" prepend-inner-icon="mdi-email"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="ชื่อผู้ใช้งาน" v-model="form.username" :error-messages="error.username" rounded="lg" variant="outlined" prepend-inner-icon="mdi-account-circle"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="รหัสผ่าน" v-model="form.password" :error-messages="error.password" rounded="lg" variant="outlined" prepend-inner-icon="mdi-lock" :append-inner-icon="show ? 'mdi-eye':'mdi-eye-off'" :type="show ? 'text':'password'" @click:append-inner="show = !show"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-text-field label="ยืนยันรหัสผ่าน" v-model="conP" :error-messages="error.conP" rounded="lg" variant="outlined" prepend-inner-icon="mdi-lock" :append-inner-icon="show2 ? 'mdi-eye':'mdi-eye-off'" :type="show2 ? 'text':'password'" @click:append-inner="show2 = !show2"></v-text-field>
                                        </v-col>
                                        <v-col cols="12" md="12">
                                            <!-- <v-select label="ประเภทสมาชิก" v-model="form.role" :error-messages="error.role" rounded="lg" variant="outlined" prepend-inner-icon="mdi-account-group" :items="typeR"></v-select> -->
                                             <v-alert variant="tonal" icon="mdi-account-school">{{ form.role }}</v-alert>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="12" md="12">
                                            <center>
                                                <v-btn class="text-center text-white " block size="large" prepend-icon="mdi-pencil" color="primary" type="submit">แก้ไข</v-btn>&nbsp;&nbsp;

                                            </center>
                                        </v-col>
                                    </v-row> 
                                </v-form>
                            </v-card-text>
                        </v-card>
                    </v-col>
                </v-row>
            </v-container>
    </v-app>
</template>

<script setup lang="ts">
import axios from 'axios'
import { eva } from '~/API/base'


const error = ref<Record<string,string>>({})
const pic_user = ref<File | null>(null)
const typeR = ['ฝ่ายบุคลากร','ผู้รับการประเมินผล','กรรมการประเมิน']
const show = ref(false)
const show2 = ref(false)
const conP = ref('')
const form = ref({
    fname:'',
    lname:'',
    email:'',
    username:'',
    password:'',
    role:''
})

const emailRegex = /^[^\s]+@[^\s]+\.[^\s]{2,}$/i

function validate(){
    const f = form.value
    error.value = {}

    if(!f.fname.trim())error.value.fname = 'กรุณากรอกชื่อ'
    if(!f.lname.trim())error.value.lname = 'กรุณากรอกนามสกุล'
    if(!f.email.trim())error.value.email = 'กรุณากรอกอีเมล'
    else if(!emailRegex.test(f.email.trim()))error.value.email = 'กรุณากรอกอีเมลให้ถูกต้อง'
    if(!f.role.trim())error.value.role = 'กรุณาเลือกประเภทสมาชิก'
    if(!f.username.trim())error.value.username = 'กรุณากรอกชื่อผู้ใช้งาน'
    else if(f.username.trim().length < 4)error.value.username = 'ชื่อผู้ใช้งานต้องยาวอย่างน้อย 4 ตัวอักษร'
    if(!f.password){
        return Object.keys(error.value).length === 0
    }else {
        if(f.password.trim().length < 6)error.value.password = 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร'
        if(!conP.value.trim())error.value.conP = 'กรุณายืนยันรหัสผ่าน'
        else if(f.password.trim() !== conP.value.trim())error.value.conP = 'รหัสผ่านไม่ตรงกัน'
    }

    return Object.keys(error.value).length === 0
}

const saveMember = async()=>{
    const token = localStorage.getItem('token')
    if(!validate())return
    try {
        await axios.put(`${eva}/edit/`,form.value,{headers:{Authorization:`Bearer ${token}`}})
        alert('ดำเนินการสำเร็จ')
        window.location.reload()
    } catch (error) {
        console.error("Error save",error);
        
    }
}
const fetch = async()=>{
    const token = localStorage.getItem('token')
    try {
        const res = await axios.get(`${eva}/edit/`,{headers:{Authorization:`Bearer ${token}`}})
        form.value = res.data
    } catch (error) {
        console.error('Error Get',error)
    }
}

onMounted(fetch)
</script>

<style scoped>

</style>