<template>
    <v-card :color="color" rounded="xl" class="pa-6 no-p mb-6" elevation="4">
        <div class="d-flex align-center">
            <v-icon :icon="icon" class="me-4" size="50" ></v-icon>
            <div>
                <div class="text-title-large font-weight-bold">{{ title }}</div>
                <div class="text-body-medium" v-if="subtitle">{{ subtitle }}</div>
            </div>
        </div>
    </v-card>
</template>
 
<script setup lang="ts">
defineProps({
    title:String,
    subtitle:String,
    icon:String,
    color:{type:String,default:'blue-grey'}
})
</script>

<style scoped>

</style>