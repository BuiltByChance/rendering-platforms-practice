<script setup>
const {data,error,refresh,status}=await useFetch('/api/stock',{query:{sku:'A'}})
</script>
<template>
  <main>
    <h1>装订手册</h1>
    <p v-if="error">暂时无法读取</p>
    <p v-else-if="data">可售 <strong>{{data.left}}</strong> 本 · <time>{{data.at}}</time></p>
    <button :disabled="status==='pending'" @click="refresh()">重新查库存</button>
    <a href="/desk">工作台</a> · <a href="/help">帮助</a>
  </main>
</template>
