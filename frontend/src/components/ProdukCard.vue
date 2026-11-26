<script setup>
import { computed } from 'vue';
import { rupiah } from '../utils/format';
const props = defineProps({ p: { type: Object, required: true } });
const hemat = computed(() => (props.p.is_surplus && props.p.harga > 0 ? Math.round((1 - props.p.harga_efektif / props.p.harga) * 100) : 0));
</script>
<template>
  <RouterLink :to="`/produk/${p.id}`" class="card produk-card">
    <div class="produk-foto">
      <img v-if="p.foto_url" :src="p.foto_url" :alt="p.nama" loading="lazy" />
      <span v-else aria-hidden="true">🥬</span>
      <span v-if="hemat > 0" class="pita">Hemat {{ hemat }}%</span>
      <span v-if="p.stok <= 0" class="pita pita-habis">Stok habis</span>
      <span class="tag-harga">{{ rupiah(p.harga_efektif) }}<small>/{{ p.satuan }}</small></span>
    </div>
    <div class="produk-info">
      <strong>{{ p.nama }}</strong>
      <span class="muted">{{ p.petani }} · {{ p.kota_petani || p.lokasi }}</span>
      <span v-if="hemat > 0" class="muted">Harga biasa <span class="coret">{{ rupiah(p.harga) }}</span></span>
      <span v-if="p.rating" class="muted">⭐ {{ p.rating }}</span>
    </div>
  </RouterLink>
</template>
