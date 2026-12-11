<script setup lang="ts">
// The "More information" of a file: how it was recorded, in small sections with a label and a
// value per line. Empty values are left out instead of printing N/A everywhere.
import { computed } from 'vue';
import { formatDate, formatRate, personName } from '@/composables/fileFacts';

const props = defineProps<{ file: any }>();

const sections = computed(() => {
  const subject = props.file?.subject ?? {};
  const experiment = props.file?.experiment ?? {};
  const protocol = experiment.protocol ?? {};
  return [
    {
      title: 'Subject',
      icon: 'mdi-paw',
      rows: {
        Name: subject.name,
        Strain: subject.strain?.name,
        Background: subject.strain?.background,
        Sex: subject.sex,
        Genotype: subject.genotype,
        Treatment: subject.treatment,
        Group: subject.group,
        Origin: subject.origin,
      },
    },
    {
      title: 'Protocol',
      icon: 'mdi-clipboard-text-outline',
      rows: {
        Name: protocol.name,
        Description: protocol.description,
        'Number of files': protocol.number_files,
        Author: personName(protocol.user),
      },
    },
    {
      title: 'Recording session',
      icon: 'mdi-microphone-variant',
      rows: {
        Name: experiment.name,
        Date: formatDate(experiment.date),
        'Group of animals': experiment.group_subject,
        'File number': props.file?.number,
        // some values already carry their unit
        Temperature: /^[^°]+$/.test(experiment.temperature ?? '')
          ? `${experiment.temperature} °C`
          : experiment.temperature,
        'Light cycle': experiment.light_cycle,
        'Sampling rate': formatRate(experiment.sampling_rate),
        'Bit depth': experiment.bit_depth && `${experiment.bit_depth} bits`,
        Laboratory: experiment.laboratory,
      },
    },
    {
      title: 'Equipment',
      icon: 'mdi-tune-variant',
      rows: {
        Microphone: experiment.microphone,
        Hardware: experiment.acquisition_hardware,
        Software: experiment.acquisition_software,
      },
    },
  ]
    .map((section) => ({
      ...section,
      rows: Object.entries(section.rows).filter(([, value]) => value),
    }))
    .filter((section) => section.rows.length);
});
</script>

<template>
  <div v-if="sections.length" class="fd">
    <section v-for="section in sections" :key="section.title" class="fd-section">
      <h4 class="fd-title">
        <v-icon size="18">{{ section.icon }}</v-icon> {{ section.title }}
      </h4>
      <dl class="fd-list">
        <template v-for="[label, value] in section.rows" :key="label">
          <dt>{{ label }}</dt>
          <dd class="fd-value">{{ value }}</dd>
        </template>
      </dl>
    </section>
  </div>
  <p v-else class="text-medium-emphasis ma-0">No more information for this file.</p>
</template>

<style scoped>
.fd {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 12px;
  align-items: start;
}
.fd-section {
  padding: 14px 16px;
  border: 1px solid #e4e4e4;
  border-radius: 12px;
  background: #fff;
  min-width: 0;
}
.fd-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #555;
}
.fd-title .v-icon {
  color: rgb(var(--v-theme-primary));
}
.fd-list {
  display: grid;
  grid-template-columns: minmax(90px, max-content) 1fr;
  gap: 6px 16px;
  margin: 0;
  font-size: 0.9rem;
}
.fd-list dt {
  color: #777;
}
.fd-list dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
}
.fd-subject + .fd-subject {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #e4e4e4;
}
.fd-subject-name {
  margin-bottom: 6px;
  font-weight: 600;
}
.fd-chip {
  max-width: 100%;
  height: auto;
  min-height: 24px;
  padding-block: 2px;
}
.fd-chip :deep(.v-chip__content) {
  white-space: normal;
}
.ror-link {
  white-space: nowrap;
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: none;
  color: rgb(var(--v-theme-primary));
}
.ror-link:hover {
  text-decoration: underline;
}
/* addresses of laboratories are written on several lines */
.fd-value {
  white-space: pre-line;
}
</style>
