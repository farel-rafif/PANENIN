<script setup>
import { ref } from 'vue';
import { unggahFoto } from '../services/api';

const props = defineProps({
  modelValue: Number,
  publik: { type: Boolean, default: false },
  awal: String,
  tombol: { type: String, default: 'Pilih Foto' }
});
const emit = defineEmits(['update:modelValue']);

const pratinjau = ref(props.awal || '');
const sibuk = ref(false);
const galat = ref('');

async function pilih(e) {
  const file = e.target.files[0];
  if (!file) return;
  sibuk.value = true; galat.value = '';
  try {
    const r = await unggahFoto(file, props.publik);
    pratinjau.value = URL.createObjectURL(file);
    emit('update:modelValue', r.id);
  } catch (err) {
    galat.value = err.message;
  } finally {
    sibuk.value = false;
  }
}
</script>
<template>
  <div class="stack" style="gap: 8px">
    <img v-if="pratinjau" :src="pratinjau" alt="Pratinjau foto" style="max-width: 260px; border-radius: 12px; border: 1px solid var(--garis)" />
    <label class="btn btn-outline" style="cursor: pointer; align-self: flex-start">
      {{ sibuk ? 'Mengunggah...' : pratinjau ? 'Ganti Foto' : tombol }}
      <input type="file" accept="image/*" hidden :disabled="sibuk" @change="pilih" />
    </label>
    <Alert v-if="galat">{{ galat }}</Alert>
  </div>
</template>
