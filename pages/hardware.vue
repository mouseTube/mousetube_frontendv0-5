<script setup lang="ts">
// The database of this version has no hardware table: the list is written in data/hardware.json.
import { Mic, MicVocal, Microchip } from '@lucide/vue';
import ListFilters from '@/components/ListFilters.vue';
import ActiveFilters from '@/components/ActiveFilters.vue';
import hardware from '~/data/hardware.json';

useSeoMeta({
  title: 'Hardware',
  description: 'The microphones and sound cards used to record mouse ultrasonic vocalizations.',
});

const search = ref<string | null>('');
const showFilters = ref(false);
const emptyFilters = () => ({ type: [] as string[] });
const filters = ref(emptyFilters());
const activeFilters = ref<InstanceType<typeof ActiveFilters> | null>(null);
const viewMode = ref<'cards' | 'table'>('cards');
const filterGroups = [
  { key: 'type', title: 'Type', icon: 'mdi-shape-outline', options: ['microphone', 'soundcard'] },
];

const resetFilters = () => {
  filters.value = emptyFilters();
};

const shown = computed(() => {
  const words = (search.value ?? '').trim().toLowerCase();
  return hardware.filter(
    (item) =>
      (!filters.value.type.length || filters.value.type.includes(item.type)) &&
      `${item.name} ${item.made_by} ${item.description}`.toLowerCase().includes(words)
  );
});

const typeIcon = (type: string) => (type === 'microphone' ? MicVocal : Microchip);
</script>

<template>
  <v-main>
    <v-container fluid>
      <v-navigation-drawer v-model="showFilters" location="left" temporary width="360">
        <ListFilters
          v-model="filters"
          :groups="filterGroups"
          noun="hardware"
          :total="shown.length"
          @reset="resetFilters"
          @close="showFilters = false"
        />
      </v-navigation-drawer>

      <v-card variant="flat" class="mx-auto" max-width="1000">
        <div class="d-flex align-center mt-1 mb-4">
          <h1><Mic /> Hardware</h1>
          <v-chip class="ms-2">{{ shown.length }}</v-chip>
        </div>

        <v-card class="mt-5 mb-5" color="grey-lighten-4">
          <v-card-text>
            A non-exhaustive list of commercial and custom-made hardware (arranged in alphabetical
            order) to record ultrasonic vocalization files. <strong>mouseTube</strong> is not a
            seller. Information about the hardware is an important metadata.
          </v-card-text>
        </v-card>

        <v-toolbar rounded="lg" class="px-2 border-sm mb-4">
          <v-text-field
            v-model="search"
            density="comfortable"
            placeholder="Search"
            prepend-inner-icon="mdi-magnify"
            style="max-width: 300px"
            variant="solo"
            clearable
            hide-details
          />
          <ActiveFilters
            ref="activeFilters"
            v-model="filters"
            :groups="filterGroups"
            @reset="resetFilters"
          />
          <v-btn
            :icon="viewMode === 'cards' ? 'mdi-table' : 'mdi-view-module'"
            variant="text"
            :title="viewMode === 'cards' ? 'Switch to Table View' : 'Switch to Card View'"
            class="me-2"
            @click="viewMode = viewMode === 'cards' ? 'table' : 'cards'"
          />
          <v-badge
            :content="activeFilters?.total"
            :model-value="!!activeFilters?.total"
            color="primary"
            offset-x="6"
            offset-y="6"
            class="me-2"
          >
            <v-btn
              icon="mdi-filter-variant"
              variant="text"
              aria-label="Filters"
              @click="showFilters = !showFilters"
            />
          </v-badge>
        </v-toolbar>

        <v-alert v-if="!shown.length" class="mt-5 border text-center" color="grey-lighten-2">
          <h3>No hardware available</h3>
          <p>Try to change the search term or remove the filters.</p>
        </v-alert>

        <v-data-table
          v-else-if="viewMode === 'table'"
          :items="shown"
          :headers="[
            { title: 'Name', value: 'name' },
            { title: 'Type', value: 'type' },
            { title: 'Made by', value: 'made_by' },
            { title: 'References', value: 'references', sortable: false },
          ]"
          :items-per-page="-1"
          class="elevation-1 mt-5"
          density="comfortable"
          hide-default-footer
        >
          <template #item.references="{ item }">
            <a
              v-for="reference in item.references"
              :key="reference.url"
              :href="reference.url"
              target="_blank"
              rel="noopener"
              :title="reference.name"
              :aria-label="reference.name"
            >
              <v-icon size="18">mdi-open-in-new</v-icon>
            </a>
            <template v-if="!item.references.length">-</template>
          </template>
        </v-data-table>

        <v-container v-else class="pa-2" fluid>
          <v-card v-for="item in shown" :key="item.name" class="list-card border-sm">
            <v-card-title class="d-flex align-center justify-space-between ga-3">
              <span class="text-wrap">{{ item.name }}</span>
              <component :is="typeIcon(item.type)" :size="28" :aria-label="item.type" />
            </v-card-title>
            <v-card-subtitle>
              <span class="text-capitalize">{{ item.type }}</span>
              <template v-if="item.made_by"> · made by {{ item.made_by }}</template>
            </v-card-subtitle>
            <v-card-text v-if="item.description" class="pt-3">{{ item.description }}</v-card-text>
            <v-card-text v-if="item.references.length" class="pt-0">
              <a
                v-for="reference in item.references"
                :key="reference.url"
                :href="reference.url"
                target="_blank"
                rel="noopener"
                class="d-block"
              >
                <v-icon size="16" class="me-1">mdi-link-variant</v-icon>{{ reference.name }}
              </a>
            </v-card-text>
          </v-card>
        </v-container>
      </v-card>
    </v-container>
  </v-main>
</template>

<style scoped>
a {
  text-decoration: none;
  color: rgba(198, 40, 40, 0.9);
}

a:hover {
  text-decoration: underline;
}
</style>
