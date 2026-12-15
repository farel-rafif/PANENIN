<script setup>
import { ref } from 'vue';

defineProps({
  modelValue: String,
  id: String,
  autocomplete: String,
  placeholder: String
});
defineEmits(['update:modelValue']);

const tampil = ref(false);
</script>

<template>
  <div class="pw">
    <input
      :id="id"
      :type="tampil ? 'text' : 'password'"
      class="input"
      :value="modelValue"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', $event.target.value)"
    />
    <button
      type="button"
      class="mata"
      :aria-label="tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
      :aria-pressed="tampil"
      @click="tampil = !tampil"
    >
      <svg v-if="!tampil" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
      </svg>
      <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.pw { position: relative; }
.pw .input { padding-right: 54px; }
.mata {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 40px; height: 40px; border: none; background: transparent; border-radius: 12px;
  cursor: pointer; color: var(--abu); display: grid; place-items: center;
}
.mata:hover { background: var(--lumut); color: var(--daun); }
</style> 