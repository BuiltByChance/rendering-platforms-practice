<script setup>
const n=ref(0)
</script>
<template>
  <main><h1>本机待办</h1><button @click="n++">已完成 {{n}}</button></main>
</template>
