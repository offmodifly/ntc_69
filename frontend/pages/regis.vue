<template>
    <v-app class="bg-style">
        <v-main >
            <v-container>
                <v-row align="center" justify="center">
                    <v-col cols="12" md="12">
                        <v-card rounded="xl" elevation="3">
                            <v-card-title>
                                <center><v-img class="mt-3" src="/img/logo.png" width="20%"></v-img></center>
                                <div class="text-center text-title-large font-weight-bold">สมัครสมาชิก</div>
                                <div class="text-center text-title-large">NTC Evaluation System</div>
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
                                        <v-col cols="12" md="6">
                                            <v-select label="ประเภทสมาชิก" v-model="form.role" :error-messages="error.role" rounded="lg" variant="outlined" prepend-inner-icon="mdi-account-group" :items="typeR"></v-select>
                                        </v-col>
                                        <v-col cols="12" md="6">
                                            <v-file-input label="รูปภาพสมาชิก" v-model="pic_user" :error-messages="error.pic_user" rounded="lg" variant="outlined" prepend-icon="" accept=".png , .jpg" hint="รองรับเฉพาะไฟล์ PNG หรือ JPG เท่านั้น" persistent-hint></v-file-input>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="12" md="12">
                                            <center>
                                                <v-btn class="text-center text-white btn-style ma-2 w-50" size="large" append-icon="mdi-arrow-right" color="error" type="submit">สมัครสมาชิก</v-btn>
                                            </center>
                                        </v-col>
                                    </v-row> 
                                </v-form>
                                <p class="text-center">หากมีบัญชีอยู่แล้ว <nuxt-link to="/" class="text-red-lighten-2">เข้าสู่ระบบ</nuxt-link></p>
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
import { api } from '~/API/base'

definePageMeta({
    layout: false
})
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
    if(!f.password.trim())error.value.password = 'กรุณากรอกรหัสผ่าน'
    else if(f.password.trim().length < 6)error.value.password = 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร'

    if(!conP.value.trim())error.value.conP = 'กรุณายืนยันรหัสผ่าน'
    else if(f.password.trim() !== conP.value.trim())error.value.conP = 'รหัสผ่านไม่ตรงกัน'

    return Object.keys(error.value).length === 0
}

const saveMember = async()=>{
    if(!validate())return
    const formdata = new FormData
    formdata.append('pic_user',pic_user.value!)
    formdata.append('form',JSON.stringify(form.value))
    try {
        await axios.post(`${api}/auth/regis`,formdata)
        alert('ดำเนินการสำเร็จ')
        navigateTo('/',{replace:true})
    } catch (error) {
        console.error("Error save",error);
        
    }
}
</script>

<style scoped>

.bg-style{
    background: linear-gradient(135deg,white 0%,rgb(255, 243, 243) 30%,rgb(212, 239, 255) 70%);
}

.btn-style{
    background: linear-gradient(135deg,rgb(255, 63, 63),rgb(255, 138, 157));
}

.btn-style:hover{
    background: linear-gradient(135deg,rgb(255, 63, 63),rgb(255, 138, 157));
    box-shadow: 0px 3px 10px 3px rgb(255, 110, 134);
}

.btn-style:active{
    background: linear-gradient(135deg,rgb(255, 63, 63),rgb(255, 138, 157));
    transform: scale(0.90);
}

.logo-float{
    animation: float 3s linear infinite;
}

.logo-box{
    position: relative;
    width: 195px;
    height: 195px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.logo-ring{
    position: absolute;
    inset: 0;
    border: 4px solid transparent;
    border-radius: 50%;
    border-bottom-color: rgb(255, 72, 72);
    border-top-color: rgb(74, 198, 255);
    animation: spin 2s linear infinite;
}

.blink{
    animation: blink 1s linear infinite;
}

.shake{
    animation: shake 0.3s ease-in-out;
}

@keyframes spin{
    to {transform: rotate(360deg);}
}

@keyframes blink{
    to {opacity: 0.2;}
}

@keyframes float{
    50% {transform: translateY(-8px);}
    50% {transform: translateY(8px);}
}

@keyframes shake{
    50% {transform: translateX(-6px);}
    50% {transform: translateX(6px);}
}

</style>