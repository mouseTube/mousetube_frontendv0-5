<!--
Created by Nicolas Torquet at 10/01/2025
torquetn@igbmc.fr
Copyright: CNRS - INSERM - UNISTRA - ICS - IGBMC
CNRS - Mouse Clinical Institute
PHENOMIN, CNRS UMR7104, INSERM U964, Université de Strasbourg
Code under GPL v3.0 licence
-->

<script setup>
import FileDetails from '@/components/FileDetails.vue';
import UsvDetections from '@/components/UsvDetections.vue';
import { doiLink, downloadLink } from '@/composables/zenodoLink';
import { countDownload, fileFacts, fileName, personName } from '@/composables/fileFacts';
////////////////////////////////
// IMPORT
////////////////////////////////

import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import debounce from 'lodash-es/debounce';
import { AudioLines } from '@lucide/vue';
import ListFilters from '@/components/ListFilters.vue';
import ActiveFilters from '@/components/ActiveFilters.vue';

useSeoMeta({
  title: 'Vocalizations',
  description:
    'Recordings of mouse ultrasonic vocalizations to search and listen to, with their spectrograms, sessions and animals.',
});

////////////////////////////////
// DATA
////////////////////////////////

const dataLoaded = ref(false);
const search = ref('');
const files = ref([]);
const next = ref(null);
const previous = ref(null);
const count = ref(0);
const currentPage = ref(1);
const perPage = ref(10);
const emptyFilters = () => ({
  valid_link: true,
  species: [],
  sex: [],
});
const filters = ref(emptyFilters());
const filterOptions = ref({ species: [], sex: [] });
const showFilters = ref(false);
const apiBaseUrl = useApiBaseUrl();
const viewMode = ref('cards');

////////////////////////////////
// METHODS
////////////////////////////////

/** The URL of the list for the search, the filters and a page (the first one by default). */
const buildUrl = (page = 1) => {
  const params = new URLSearchParams({ page_size: perPage.value, page });
  if (search.value) params.set('search', search.value);
  if (filters.value.valid_link) params.set('filter', 'is_valid_link');
  for (const [name, values] of Object.entries(filters.value)) {
    if (Array.isArray(values) && values.length) params.set(name, values.join(','));
  }
  return `${apiBaseUrl}/file/?${params}`;
};

const resetFilters = () => {
  filters.value = emptyFilters();
};
const filterToggles = [
  {
    key: 'valid_link',
    label: 'Only files that can be downloaded',
    chip: 'Including files without a download link',
    default: true,
  },
];
const filterGroups = computed(() => [
  {
    key: 'species',
    title: 'Species',
    icon: 'mdi-paw',
    options: filterOptions.value.species,
    labels: { 'Mus musculus': 'Mouse', 'Rattus norvegicus': 'Rat' },
  },
  { key: 'sex', title: 'Sex', icon: 'mdi-gender-male-female', options: filterOptions.value.sex },
]);
const activeFilters = ref(null);

async function fetchFilterOptions() {
  try {
    filterOptions.value = (await axios.get(`${apiBaseUrl}/file/filters/`)).data;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('error while loading the filter options :', error);
  }
}

/**
 * Fetch files from the API
 * @param {string} url - The URL to fetch data from
 */
const fetchFiles = async (url = buildUrl()) => {
  dataLoaded.value = false;
  try {
    const response = await axios.get(url);
    files.value = response.data.results;
    next.value = response.data.next;
    previous.value = response.data.previous;
    count.value = response.data.count;
    currentPage.value = new URL(url).searchParams.get('page') || 1;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('error while loading files :', error);
  } finally {
    dataLoaded.value = true;
  }
};

/**
 * Debounced search function
 * @param {string} searchTerm - The search term to filter files
 */
const onSearch = debounce(() => {
  fetchFiles(buildUrl());
}, 600);

const incrementDownloads = (file) => countDownload(file, downloadLink(file));

const lastPage = computed(() => Math.ceil(count.value / perPage.value));

const lastPageUrl = computed(() => buildUrl(lastPage.value));
const firstPageUrl = computed(() => buildUrl(1));

////////////////////////////////
// WATCHER
////////////////////////////////

watch(perPage, async () => {
  await fetchFiles();
});

watch(
  filters,
  async () => {
    await fetchFiles();
  },
  { deep: true }
);

watch(search, async (newSearch) => {
  if (newSearch === null) {
    search.value = '';
    await fetchFiles();
  }
});

////////////////////////////////
// ONMOUNTED
////////////////////////////////

onMounted(() => {
  fetchFilterOptions();
  fetchFiles();
});
</script>

<template>
  <v-main>
    <v-container fluid>
      <v-row>
        <!-- Filters -->
        <v-navigation-drawer v-model="showFilters" location="left" temporary width="360">
          <ListFilters
            v-model="filters"
            :groups="filterGroups"
            :toggles="filterToggles"
            noun="vocalization(s)"
            :total="count"
            @reset="resetFilters"
            @close="showFilters = false"
          />
        </v-navigation-drawer>
        <v-col>
          <v-card variant="flat" class="mx-auto" max-width="1000">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2 mt-1 mb-4">
              <div class="d-flex align-center">
                <h1><AudioLines /> Vocalizations</h1>
                <v-chip v-if="count > 0" class="ms-2">{{ count }}</v-chip>
              </div>
            </div>
            <v-card class="mt-5 mb-5" color="grey-lighten-4">
              <v-card-text>
                Recordings of rodent ultrasonic vocalizations shared by the community. Each file
                comes with the context in which it was recorded: protocol, animals, format and
                sampling rate. The files are stored in external repositories such as Zenodo: use the
                DOI or the Download button to get them.
              </v-card-text>
            </v-card>
            <!-- Search bar  -->
            <v-toolbar rounded="lg" class="px-2 border-sm">
              <v-text-field
                v-model="search"
                @input="onSearch"
                density="comfortable"
                placeholder="Search"
                prepend-inner-icon="mdi-magnify"
                style="max-width: 300px"
                variant="solo"
                clearable
                hide-details
                :autofocus="true"
              />
              <ActiveFilters
                ref="activeFilters"
                v-model="filters"
                :groups="filterGroups"
                :toggles="filterToggles"
                @reset="resetFilters"
              />
              <v-btn
                icon
                variant="text"
                @click="viewMode = viewMode === 'cards' ? 'table' : 'cards'"
                :title="viewMode === 'cards' ? 'Switch to Table View' : 'Switch to Card View'"
                class="me-2"
              >
                <v-icon>{{ viewMode === 'cards' ? 'mdi-table' : 'mdi-view-module' }}</v-icon>
              </v-btn>

              <v-select
                v-model="perPage"
                :items="[10, 20, 50, 100]"
                density="compact"
                variant="outlined"
                style="max-width: 100px; font-size: 12px"
                attach="body"
                :menu-props="{ contentClass: 'select-dropdown-zfix' }"
                hide-details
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
            <!-- Loading spinner  -->
            <v-progress-circular
              v-if="!dataLoaded"
              indeterminate
              color="primary"
              class="d-block mx-auto my-5"
            ></v-progress-circular>
            <!-- No data message -->
            <v-alert
              v-else-if="(count === 0) & dataLoaded"
              class="mt-5 border"
              type="info"
              color="grey-lighten-2"
            >
              <v-row>
                <v-col class="text-center">
                  <h3>No data available</h3>
                  <p>Try to change the search term or remove the filters.</p>
                </v-col>
              </v-row>
            </v-alert>
            <v-data-table
              v-if="viewMode === 'table'"
              :items="files"
              :headers="[
                { title: 'Name', value: 'name' },
                { title: 'Author', value: 'author' },
                { title: 'Protocol', value: 'experiment.protocol.name' },
                { title: 'Date', value: 'experiment.date' },
                { title: 'Species', value: 'species.name' },
                { title: 'Download', value: 'downloads' },
              ]"
              :items-per-page="perPage"
              class="elevation-1 mt-5"
              :loading="!dataLoaded"
              loading-text="Loading..."
              density="comfortable"
              hide-default-footer
              :footer-props="{
                showFirstLastPage: false,
                showCurrentPage: false,
                itemsPerPageOptions: [],
              }"
            >
              <template #item.name="{ item }">
                <span class="font-weight-bold" style="white-space: nowrap">{{
                  fileName(item)
                }}</span>
              </template>

              <!-- Author -->
              <template #item.author="{ item }">
                {{ personName(item.experiment?.protocol?.user) }}
              </template>

              <template #item.downloads="{ item }">
                <v-btn
                  v-if="item.is_valid_link"
                  color="red-darken-4"
                  prepend-icon="mdi-download"
                  variant="tonal"
                  elevation="4"
                  class="ma-1 hover-effect border-sm"
                  :title="`Download only ${fileName(item)}`"
                  @click="incrementDownloads(item)"
                >
                  Download
                </v-btn>
                <v-btn
                  v-else
                  color="grey"
                  prepend-icon="mdi-alert-circle"
                  variant="tonal"
                  elevation="4"
                  class="ma-1 border-sm"
                  :href="downloadLink(item)"
                  target="_blank"
                >
                  Invalid link
                </v-btn>
              </template>
            </v-data-table>

            <!-- Data display -->
            <v-data-iterator v-else class="mt-5" :items="files" :items-per-page="perPage">
              <template v-slot:default="{ items }">
                <v-container class="pa-2" fluid>
                  <v-card
                    class="list-card border-sm"
                    v-for="{ raw: file } in items"
                    :key="file.id"
                    elevated
                  >
                    <div class="card-head">
                      <div class="card-head-text">
                        <v-card-title class="font-weight-bold card-title">
                          <NuxtLink
                            :to="`/vocalization/${file.id}`"
                            class="object-link"
                            @click.stop
                            >{{ fileName(file) }}</NuxtLink
                          >
                        </v-card-title>
                        <v-card-subtitle>
                          {{ personName(file.experiment?.protocol?.user) }}
                        </v-card-subtitle>
                      </div>
                      <!-- fixed layout: the count can grow without moving the logo -->
                      <div class="card-head-side">
                        <span class="downloads-pill" :title="`${file.downloads} downloads`">
                          <v-icon size="14">mdi-download</v-icon>{{ file.downloads }}
                        </span>
                      </div>
                    </div>
                    <v-card-item class="bg-surface-light pt-4">
                      <dl class="facts">
                        <div v-for="fact in fileFacts(file)" :key="fact.label" class="fact">
                          <dt>{{ fact.label }}</dt>
                          <dd>
                            <v-chip
                              v-if="fact.chip && fact.value !== 'N/A'"
                              size="small"
                              label
                              variant="tonal"
                              :color="fact.chip"
                              >{{ fact.value }}</v-chip
                            >
                            <template v-else>{{ fact.value }}</template>
                          </dd>
                        </div>
                      </dl>
                    </v-card-item>
                    <!-- Expansion Panel -->
                    <v-expansion-panels multiple>
                      <v-expansion-panel>
                        <v-expansion-panel-title>
                          <v-icon size="18" class="me-2">mdi-information-outline</v-icon>
                          More information
                          <span class="text-caption text-medium-emphasis ms-3 d-none d-sm-inline"
                            >subjects, protocol, session, equipment</span
                          >
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                          <FileDetails :file="file" />
                        </v-expansion-panel-text>
                      </v-expansion-panel>
                      <v-expansion-panel v-if="file.usv_detections?.length">
                        <v-expansion-panel-title>
                          <v-icon size="18" class="me-2">mdi-waveform</v-icon>
                          USV detections
                          <span
                            v-for="d in file.usv_detections"
                            :key="d.tool"
                            class="text-caption text-medium-emphasis ms-3 d-none d-sm-inline"
                            >{{ d.label }} {{ d.summary.calls }}</span
                          >
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                          <UsvDetections :file-id="file.id" :detections="file.usv_detections" />
                        </v-expansion-panel-text>
                      </v-expansion-panel>
                    </v-expansion-panels>
                    <v-divider class="mx-4"></v-divider>

                    <!-- Actions: DOI and Download -->
                    <v-card-actions class="d-flex align-center">
                      <v-row class="w-100">
                        <v-col class="d-flex align-center" cols="auto">
                          <v-chip class="ma-2" label variant="tonal" color="blue" v-if="file.doi">
                            DOI:
                            <a
                              v-if="file.doi.includes('zenodo')"
                              :href="doiLink(file.doi)"
                              target="_blank"
                              class="doi"
                            >
                              {{ file.doi }}
                            </a>
                          </v-chip>
                          <span v-if="file.notes" class="ml-2">
                            <strong class="mr-2">Notes:</strong> {{ file.notes }}
                          </span>
                        </v-col>
                        <v-spacer></v-spacer>
                        <v-col class="d-flex justify-end" cols="auto">
                          <v-btn
                            v-if="file.is_valid_link"
                            color="primary"
                            prepend-icon="mdi-download"
                            variant="flat"
                            elevation="0"
                            class="ma-2 hover-effect border-sm"
                            :title="`Download only ${file.name || 'this recording'}`"
                            @click="incrementDownloads(file)"
                          >
                            Download
                          </v-btn>
                          <v-btn
                            v-else
                            color="grey"
                            prepend-icon="mdi-alert-circle"
                            variant="flat"
                            elevation="0"
                            class="ma-2 border-sm"
                          >
                            <a :href="downloadLink(file)" target="_blank"> Invalid link</a>
                          </v-btn>
                        </v-col>
                      </v-row>
                    </v-card-actions>
                  </v-card>
                </v-container>
              </template>
            </v-data-iterator>

            <!-- Pagination -->
            <div class="d-flex align-center justify-center pa-4">
              <v-btn
                :disabled="currentPage == 1"
                icon="mdi-skip-backward"
                density="comfortable"
                variant="outlined"
                rounded
                @click="fetchFiles(firstPageUrl)"
              ></v-btn>
              <v-btn
                :disabled="!previous"
                icon="mdi-arrow-left"
                density="comfortable"
                variant="outlined"
                rounded
                @click="fetchFiles(previous)"
              ></v-btn>
              <div class="mx-2 text-caption">
                Page {{ currentPage }} / {{ Math.ceil(count / perPage) }}
              </div>
              <v-btn
                :disabled="!next"
                icon="mdi-arrow-right"
                density="comfortable"
                variant="outlined"
                rounded
                @click="fetchFiles(next)"
              ></v-btn>
              <v-btn
                :disabled="currentPage == Math.ceil(count / perPage)"
                icon="mdi-skip-forward"
                density="comfortable"
                variant="outlined"
                rounded
                @click="fetchFiles(lastPageUrl)"
              ></v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-main>
</template>

<style scoped>
a {
  text-decoration: none;
  color: rgb(219, 98, 98);
}

.doi {
  color: inherit;
}

.doi:hover {
  text-decoration: underline;
}

li {
  list-style: none;
}

::v-deep(.v-data-table-footer) {
  display: none !important;
}
</style>
