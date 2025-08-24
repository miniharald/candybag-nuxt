import { defineNuxtPlugin } from '#app'

import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('Dialog', Dialog)
  nuxtApp.vueApp.component('InputText', InputText);
  nuxtApp.vueApp.component('Select', Select);
});
