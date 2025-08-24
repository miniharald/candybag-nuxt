<template>
  <div class="flex flex-col items-center min-h-screen bg-candybag-blue-700 text-candybag-neutral-100 p-8">
    <CandybagPageHeader 
      title="Inställningar" 
      subtitle="Anpassa spelnivåer för varje kategori" 
    />
    <CandybagCard class="w-full max-w-md p-8">
      <div v-if="loadingCategories" class="mb-4 text-center">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-600 mx-auto"></div>
        <p class="text-sm mt-2">Laddar kategorier...</p>
      </div>
      
      <form v-else @submit.prevent="saveSettings">
        <div v-for="category in gamesStore.gameCategories" :key="category.name" class="mb-6">
          <label :for="`${category.name}-level`" class="block font-bold mb-1 text-base text-candybag-neutral-100">
            Svårighetsgrad - {{ category.displayName }}
          </label>
          <div class="text-sm mb-2" v-if="categoryLevels[category.name]">
            {{ getHelpText(category.name, categoryLevels[category.name] ?? 1) }}
          </div>
          <CandybagSelect
            v-model="categoryLevels[category.name]"
            :options="difficultyOptions"
            :id="`${category.name}-level`"
            optionLabel="label"
            optionValue="value"
            placeholder="Välj nivå"
          />
        </div>
        
        <div v-if="isLoading" class="mb-4 text-center">
          <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-600 mx-auto"></div>
          <p class="text-sm mt-2">Sparar inställningar...</p>
        </div>
        <div v-if="successMessage" class="mb-4 text-center text-candybag-success-500">
          <p class="text-sm">{{ successMessage }}</p>
        </div>
        <div v-if="errorMessage" class="mb-4 text-center text-candybag-error-500">
          <p class="text-sm">{{ errorMessage }}</p>
        </div>
        <CandybagButton 
          type="submit" 
          class="mx-auto mt-4 flex items-center justify-center" 
          :icon="'mdi:content-save'" 
          :disabled="isLoading"
        >
          {{ isLoading ? 'Sparar...' : 'Spara' }}
        </CandybagButton>
      </form>
    </CandybagCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import CandybagCard from '~/components/ui/CandybagCard.vue';
import CandybagButton from '~/components/ui/CandybagButton.vue';
import CandybagSelect from '~/components/forms/CandybagSelect.vue';
import CandybagPageHeader from '~/components/ui/CandybagPageHeader.vue';
import { useUserStore } from '~/stores/userStore';
import { useGamesStore } from '~/stores/gamesStore';

const userStore = useUserStore();
const gamesStore = useGamesStore();
const categoryLevels = reactive<Record<string, number>>({});
const loadingCategories = ref(true);
const isLoading = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

function getHelpText(categoryName: string, level: number): string {
  const texts = helpTexts[categoryName] ?? undefined;
  if (texts) {
    return texts[level] || texts[1] || 'Hjälptext saknas.';
  }
  return 'Hjälptext saknas.';
}

const difficultyOptions = [
  { label: 'Nivå 1', value: 1 },
  { label: 'Nivå 2', value: 2 },
  { label: 'Nivå 3', value: 3 },
];

const helpTexts: Record<string, Record<number, string>> = {
  spelling: {
    1: 'Här tränar du att stava korta, ljudenliga ord.',
    2: 'Nu möter du ord där bokstäver kan låta annorlunda och ord med dubbelteckning. Exempel på knepiga ljud: g låter /j/ i giraff, k låter /tj/ i kyrka, och sj-ljudet kan stavas sj, skj eller stj. Tänk också på regeln: kort vokal → dubbel konsonant (t.ex. blomma, sommar). Ljuda långsamt, lyssna på vokalen och avgör om någon konsonant ska dubblas.',
    3: 'Här arbetar du med längre ord och sammansatta ord, till exempel sköldpadda och motorcykel. Dela upp ordet i stavelser eller delar (motor + cykel), stava del för del och sätt ihop. Var uppmärksam på bokstäver som inte hörs tydligt och på dubbelteckningar.'
  },
  math: {
    1: 'Här tränar du på att räkna med små tal och enkla additioner och subtraktioner. Du får öva på att lägga ihop och ta bort, till exempel 3 + 2 eller 5 - 1.',
    2: 'Nu möter du lite större tal och svårare uppgifter. Du får öva på att räkna med tiotal och ental, och ibland använda multiplikation och division. Exempel: 22 + 18, 40 - 17, 3 × 4, 9 ÷ 3.',
    3: 'Här arbetar du med ännu större tal och blandade räknesätt. Du får lösa kluriga problem, använda flera steg och tänka logiskt. Exempel: 451 + 271, 200 - 136, 6 × 17, 48 ÷ 6. Testa att räkna i huvudet och skriv gärna ner mellansteget!'
  },
  reading: {
    1: 'Här tränar du att läsa korta, ljudenliga ord.',
    2: 'Nu möter du ord där bokstäver kan låta annorlunda och ord med dubbel konsonant. Exempel: g kan låta /j/ i giraff, k kan låta /tj/ i kyrka, och sj-ljudet kan stavas sj, sk (före e, i, y, ä, ö), skj eller stj (sjö, sked, skjorta, stjärna). Titta också på vokalen: kort vokal → ofta dubbel konsonant (blomma, sommar). Prova gärna båda ljuden för g och k om ordet först känns konstigt.',
    3: 'Här läser du längre ord och sammansatta ord, t.ex. sköldpadda och motorcykel. Dela upp ordet i stavelser eller delar (motor + cykel), läs del för del och sätt ihop. Var uppmärksam på svåra ljud (t.ex. sk före i/y/ä/ö) och på dubbelteckningar. Läs hela ordet en gång till i normalt tempo för att kontrollera att det låter rätt'
  }
};

async function loadGameCategories() {
  try {
    await gamesStore.fetchGameData();
    
    const currentSettings = userStore.getAllGameSettings();
    gamesStore.gameCategories.forEach(category => {
      categoryLevels[category.name] = currentSettings[category.name] || 1;
    });
  } catch (error) {
    console.error('Error loading game categories:', error);
    errorMessage.value = 'Kunde inte ladda spelkategorier. Försök igen.';
  } finally {
    loadingCategories.value = false;
  }
}

onMounted(async () => {
  await loadGameCategories();
});

async function saveSettings() {
  isLoading.value = true;
  successMessage.value = '';
  errorMessage.value = '';
  
  try {
    await userStore.saveAllGameSettings(categoryLevels);
    
    successMessage.value = 'Inställningar sparade!';
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      successMessage.value = '';
    }, 3000);
  } catch (error) {
    console.error('Error saving settings:', error);
    errorMessage.value = 'Kunde inte spara inställningar. Försök igen.';
    
    // Clear error message after 5 seconds
    setTimeout(() => {
      errorMessage.value = '';
    }, 5000);
  } finally {
    isLoading.value = false;
  }
}
</script>
