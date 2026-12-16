export default defineNuxtRouteMiddleware((to)=>{
    if(!import.meta.client)return
    const must = localStorage.getItem('token')
    if(must && to.path.startsWith('/Evaluatee') && to.path !== '/Evaluatee/changPw'){
        return navigateTo('/Evaluatee/changPw')
    }
})