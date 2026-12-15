import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuth } from './stores/auth';
import { useKeranjang } from './stores/keranjang';
import Alert from './components/Alert.vue';
import StatusBadge from './components/StatusBadge.vue';
import ProdukCard from './components/ProdukCard.vue';
import UploadFoto from './components/UploadFoto.vue';
import Kosong from './components/Kosong.vue';
import PasswordInput from './components/PasswordInput.vue';
import './assets/main.css';

const app = createApp(App);
const pinia = createPinia();
app.use(pinia).use(router);

app.component('Alert', Alert);
app.component('StatusBadge', StatusBadge);
app.component('ProdukCard', ProdukCard);
app.component('UploadFoto', UploadFoto);
app.component('Kosong', Kosong);
app.component('PasswordInput', PasswordInput);

const auth = useAuth();
const keranjang = useKeranjang();

// Sesi berakhir: keluar otomatis dan arahkan ke halaman masuk
window.addEventListener('panenin:sesi-habis', () => {
  auth.keluar();
  keranjang.reset();
  router.push({ path: '/login', query: { info: 'Sesi Anda sudah berakhir. Silakan masuk lagi.' } });
});

(async () => {
  await auth.muatSaya();
  if (auth.masuk) keranjang.muat().catch(() => {});
  app.mount('#app');
})();
