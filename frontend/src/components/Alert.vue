<script setup>
defineProps({ tipe: { type: String, default: 'error' } });
</script>
<template>
  <div class="alert" :class="`alert-${tipe}`" role="alert"><slot /></div>
</template>
