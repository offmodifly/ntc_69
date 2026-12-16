<template>
    <v-app>
        <v-main>
            <v-container>
                <v-row>
                    <v-col cols="12" md="12">
                        <page-header title="รายงานการประเมิน" subtitle="ออกเอกสารรายงานผู้รับและกรรมการประเมิน" icon="mdi-printer"></page-header>

                        <v-row>
                            <v-col cols="12" md="6" v-for="c in card" :key="c.title">
                                <v-card class="pa-4" :to="c.link" rounded="xl" elevation="3">
                                    <v-list bg-color="transparent">
                                        <v-list-item :title="c.title" :subtitle="c.detail" :prepend-icon="c.icon" class="px-0"></v-list-item>
                                    </v-list> 
                                </v-card>
                            </v-col>
                        </v-row>
                    </v-col>
                </v-row>
            </v-container>
        </v-main>
    </v-app>
</template>

<script setup lang="ts">
const card = [
    {title:'รายงานผู้รับการประเมิน',detail:'รายงานผลรายชื่อผู้รับการประเมิน',icon:'mdi-account-school',link:'/Staff/re_eva'},
    {title:'รายงานกรรมการประเมิน',detail:'รายงานผลรายชื่อกรรมการประเมิน',icon:'mdi-account-star',link:'/Staff/re_commit'},
]
</script>

<style scoped>

</style>