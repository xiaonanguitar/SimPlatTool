import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import { createPinia } from 'pinia';
import { useToolStore } from './stores/toolStore';
import App from './App.vue';

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(ElementPlus);
// initialize stores
const store = useToolStore();
if (store && store.init) store.init();
app.mount('#app');
