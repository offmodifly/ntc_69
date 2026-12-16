<template>
    <v-container>
        <PageHeader title="ตรวจสอบคะแนนการประเมิน" subtitle="ตรวจสอบผลการประเมินของผู้รับการประเมินหรือกรรมการประเมิน" icon="mdi-magnify" color="#7d0c14"></PageHeader>

        <v-row>
            <v-col cols="12" md="6" v-for="m in menus" :key="m.to">
                <v-card elevation="4" rounded="xl" class="pa-4" :to="m.to">
                    <div class="d-flex align-center">
                        <v-avatar :color="m.color" size="59" class="me-4">
                            <v-icon :icon="m.icon" size="30"></v-icon>
                        </v-avatar>
                        <div>
                            <div class="text-title-large font-weight-bold">{{ m.title }}</div>
                            <div class="text-medium-emphasis">{{ m.detail }}</div>
                        </div>
                    </div>
                </v-card>
            </v-col>
        </v-row>
    </v-container>
</template>

<script setup lang="ts">
const menus = [
    {title:'ผลการประเมินของผู้รับการประเมิน',detail:'คะแนนการประเมินของผู้รับการประเมิน',color:'green',icon:'mdi-account-school',to:'/Evaluatee/Score_member'},
    {title:'ผลการประเมินขอกรรมการประเมิน',detail:'คะแนนการประเมินของกรรมการประเมิน',color:'blue',icon:'mdi-account-star',to:'/Evaluatee/Score_commit'},
]
</script>

<style scoped>

</style>