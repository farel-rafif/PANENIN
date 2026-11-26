<script setup>
import { label, warna } from '../utils/format';
defineProps({ status: String });
</script>
<template>
  <span class="badge" :class="warna(status) ? `badge-${warna(status)}` : ''">{{ label(status) }}</span>
</template>
