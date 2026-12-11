<script setup lang="ts">
import { AudioLines } from '@lucide/vue';
import FileDetails from '@/components/FileDetails.vue';
import UsvDetections from '@/components/UsvDetections.vue';
import { doiLink, downloadLink } from '@/composables/zenodoLink';
import { countDownload, fileFacts, fileName, personName } from '@/composables/fileFacts';

// The page of one vocalization (a file): what it is, how it looks, how it was recorded.
const {
  object: file,
  siteUrl,
  pageUrl,
} = await useObjectPage<any>('vocalization', 'file', 'Vocalization');
const apiBaseUrl = useApiBaseUrl();
const name = fileName(file.value);
const experiment = computed(() => file.value.experiment ?? {});
const byline = computed(() =>
  [personName(experiment.value.protocol?.user), experiment.value.laboratory?.split('\n')[0]]
    .filter(Boolean)
    .join(' · ')
);

// the figures of the recording, as tiles
const TILES = ['Sampling rate', 'Bit depth', 'Format', 'Date'];
const tiles = computed(() =>
  fileFacts(file.value).filter((fact) => TILES.includes(fact.label) && fact.value !== 'N/A')
);

const images = computed(() => {
  const base = apiBaseUrl.replace(/\/api\/?$/, ''); // the media are served next to the API
  return [
    { src: file.value.spectrogram, title: 'Spectrogram' },
    { src: file.value.plot, title: 'Analysis' },
  ]
    .filter((image) => image.src)
    .map((image) => ({ ...image, src: `${base}${image.src}` }));
});
const imageTab = ref(0);

const description = shortText(
  experiment.value.protocol?.description,
  'Recording of mouse ultrasonic vocalizations on mouseTube.'
);
setPageHead({
  title: name,
  description,
  pageUrl,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'AudioObject',
    name,
    description,
    url: pageUrl,
    ...(file.value.doi ? { identifier: doiLink(file.value.doi) } : {}),
    ...(downloadLink(file.value) ? { contentUrl: downloadLink(file.value) } : {}),
    isAccessibleForFree: true,
    includedInDataCatalog: { '@type': 'DataCatalog', name: 'mouseTube', url: siteUrl },
  },
});

const download = () => countDownload(file.value, downloadLink(file.value));

// the files that go with the recording on its repository (detections, images, analyses)
const { staff, records, loadRecord, othersOf } = useDatasetDownloads();
const record = computed(() => records.value[file.value.id]);
// shown once read, and only when the record holds something besides the recording itself
const complementary = computed(() => othersOf(file.value));
onMounted(() => {
  if (onZenodo(file.value)) loadRecord(file.value);
});

const copied = ref('');
const copy = async (what: string, text: string) => {
  copied.value = (await copyText(text)) ? `${what} copied` : `${what} could not be copied`;
};
</script>

<template>
  <v-main>
    <v-container class="object-page">
      <NuxtLink to="/vocalizations" class="back">
        <v-icon size="16">mdi-arrow-left</v-icon> All vocalizations
      </NuxtLink>

      <header class="o-hero">
        <div class="o-hero__top">
          <div>
            <h1 class="o-hero__title"><AudioLines :size="26" /> {{ name }}</h1>
            <div v-if="byline" class="o-hero__sub">{{ byline }}</div>
          </div>
          <div class="o-hero__side">
            <span class="downloads-pill" :title="`${file.downloads ?? 0} downloads`">
              <v-icon size="14">mdi-download</v-icon>{{ file.downloads ?? 0 }}
            </span>
            <v-btn
              v-if="downloadLink(file)"
              color="primary"
              prepend-icon="mdi-download"
              variant="flat"
              elevation="0"
              class="hover-effect"
              :title="`Download only ${name}`"
              @click="download"
            >
              Download
            </v-btn>
          </div>
        </div>
      </header>

      <div v-if="tiles.length" class="o-tiles">
        <div v-for="tile in tiles" :key="tile.label" class="o-tile">
          <div class="o-tile__value">{{ tile.value }}</div>
          <div class="o-tile__label">{{ tile.label }}</div>
        </div>
      </div>

      <div class="o-grid">
        <div class="o-main">
          <section v-if="experiment.protocol?.description || file.notes" class="o-card">
            <h2 class="o-card__title">
              <v-icon size="18">mdi-text-long</v-icon> About this recording
            </h2>
            <p v-if="experiment.protocol?.description" class="about-text">
              {{ experiment.protocol.description }}
            </p>
            <p v-if="file.notes"><strong>Notes:</strong> {{ file.notes }}</p>
          </section>

          <section v-if="file.usv_detections?.length" class="o-card">
            <h2 class="o-card__title"><v-icon size="18">mdi-waveform</v-icon> USV detections</h2>
            <UsvDetections :file-id="file.id" :detections="file.usv_detections" />
          </section>

          <section v-if="images.length" class="o-card">
            <h2 class="o-card__title"><v-icon size="18">mdi-image-outline</v-icon> Spectrogram</h2>
            <v-tabs v-if="images.length > 1" v-model="imageTab" density="compact" class="mb-3">
              <v-tab v-for="(image, i) in images" :key="image.src" :value="i">{{
                image.title
              }}</v-tab>
            </v-tabs>
            <figure class="o-image">
              <a :href="images[imageTab].src" target="_blank" rel="noopener" title="Full size">
                <img :src="images[imageTab].src" :alt="`${images[imageTab].title} of ${name}`" />
              </a>
            </figure>
          </section>

          <section v-if="record && !record.loading && complementary.length" class="o-card">
            <h2 class="o-card__title">
              <v-icon size="18">mdi-paperclip</v-icon> Complementary files
            </h2>
            <div class="d-flex align-center flex-wrap ga-2">
              <span class="text-medium-emphasis"
                >The other files of this recording on its repository: detections, images,
                analyses.</span
              >
              <v-spacer />
              <v-btn
                v-if="staff"
                color="teal-darken-2"
                variant="tonal"
                size="small"
                prepend-icon="mdi-folder-zip-outline"
                title="Download every file of this record in one zip"
                :href="`${apiBaseUrl}/file/${file.id}/record-download/`"
              >
                Download all (zip)
              </v-btn>
            </div>
            <div class="mt-2">
              <div v-for="recordFile in complementary" :key="recordFile.name" class="o-row">
                <a
                  :href="`${record.record}/preview/${encodeURIComponent(recordFile.name)}`"
                  target="_blank"
                  rel="noopener"
                  title="Preview on the repository"
                  >{{ recordFile.name }} <v-icon size="12">mdi-open-in-new</v-icon></a
                >
                <small>{{ formatSize(recordFile.size) }}</small>
                <v-btn
                  color="teal-darken-2"
                  variant="tonal"
                  size="x-small"
                  class="ms-auto"
                  prepend-icon="mdi-download"
                  :href="recordFile.url"
                  :title="`Download ${recordFile.name}`"
                >
                  Download
                </v-btn>
              </div>
            </div>
          </section>
        </div>

        <aside class="o-side">
          <FileDetails :file="file" />

          <section class="o-card">
            <h2 class="o-card__title">
              <v-icon size="18">mdi-share-variant</v-icon> Cite and share
            </h2>
            <div v-if="file.doi" class="o-row">
              <a :href="doiLink(file.doi)" target="_blank" rel="noopener">DOI {{ file.doi }}</a>
              <v-btn
                size="x-small"
                variant="text"
                icon="mdi-content-copy"
                title="Copy the DOI"
                @click="copy('DOI', file.doi)"
              />
            </div>
            <div class="o-row">
              <span>Link to this page</span>
              <v-btn
                size="x-small"
                variant="text"
                icon="mdi-content-copy"
                title="Copy the link"
                @click="copy('Link', pageUrl)"
              />
            </div>
          </section>
        </aside>
      </div>
    </v-container>
    <v-snackbar :model-value="!!copied" timeout="2000" @update:model-value="copied = ''">{{
      copied
    }}</v-snackbar>
  </v-main>
</template>

<style scoped>
.about-text {
  white-space: pre-line;
}
</style>
