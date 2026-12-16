<template>
    <v-app class="bg-style">
        <v-main class="d-flex align-center">
            <v-container style="max-width: 560px !important;">
                <PageHeader title="เปลี่ยนรหัสครั้งแรก" subtitle="เปลี่ยนรหัสผ่านเพื่อความปลอดภัยของท่าน" icon="mdi-lock-reset" color="#7d0c14"></PageHeader>

                <v-form @submit.prevent="saveMember">
                    <v-card rounded="xl" elevation="5" class="pa-5">
                        <v-text-field label="รหัสผ่านเดิม" v-model="form.oldPw" :error-messages="error.oldPw" rounded="lg" variant="outlined" prepend-inner-icon="mdi-lock-outline" :append-inner-icon="show ? 'mdi-eye':'mdi-eye-off'" :type="show ? 'text':'password'" @click:append-inner="show = !show"></v-text-field>
                        <v-text-field label="รหัสผ่านใหม่ (รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร)" v-model="form.newPw" :error-messages="error.newPw" rounded="lg" variant="outlined" prepend-inner-icon="mdi-lock" :append-inner-icon="show2 ? 'mdi-eye':'mdi-eye-off'" :type="show2 ? 'text':'password'" @click:append-inner="show2 = !show2"></v-text-field>
                        <v-text-field label="ยืนยันรหัสผ่าน" v-model="confirm" :error-messages="error.confirm" rounded="lg" variant="outlined" prepend-inner-icon="mdi-lock-check" :append-inner-icon="show3 ? 'mdi-eye':'mdi-eye-off'" :type="show3 ? 'text':'password'" @click:append-inner="show3 = !show3"></v-text-field>
                        <v-btn color="#7d0c14" block prepend-icon="mdi-content-save" type="submit" >เปลี่ยนรหัสผ่าน</v-btn>
                    </v-card>
                </v-form>
            </v-container> 
        </v-main>
        
    </v-app>
    
</template>

<script setup lang="ts">
import axios from 'axios';
import { api } from '~/API/base';

definePageMeta({
    layout:false
})

const form = ref({
    oldPw:'',
    newPw:''
})
const error = ref<Record<string,string>>({})
const confirm = ref('')
const show = ref(false)
const show2 = ref(false)
const show3 = ref(false)

function validate(){
    error.value ={}
    if(!form.value.oldPw)error.value.oldPw = 'กรุณากรอกรหัสผ่านเดิม'

    if(!form.value.newPw)error.value.newPw = 'กรุณากรอกรหัสผ่านใหม่'
    else if(form.value.newPw.trim().length < 6)error.value.newPw = 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร'

    if(!confirm.value)error.value.confirm ='กรุณายืนยันรหัสผ่าน'
    else if(form.value.newPw.trim() !== confirm.value.trim())error.value.confirm = 'รหัสผ่านไม่ตรงกัน'
    return Object.keys(error.value).length === 0

}

const saveMember = async()=>{
    const token = localStorage.getItem('token')

    if(!validate())return
    try {
        await axios.put(`${api}/auth/reset`,form.value,{headers:{Authorization:`Bearer ${token}`}})
        alert('ดำเนินการสำเร็จ')
        navigateTo('/Evaluatee',{replace:true})
    } catch (error) {
        console.error("Error save",error);
        
    }
}
</script>

<style scoped>
.bg-style{
    background: radial-gradient(rgb(255, 231, 231),rgb(224, 244, 255));
}
</style>