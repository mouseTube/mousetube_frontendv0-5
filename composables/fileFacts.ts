// What the pages say of a vocalization (a file), shared by the list and the page of one.
import axios from 'axios';

export const fileName = (file: any): string =>
  file.name || file.link?.split('/').pop() || `Recording ${file.id}`;

export const personName = (person: any): string =>
  [person?.first_name_user, person?.name_user].filter(Boolean).join(' ');

export const formatDate = (value: string | null | undefined) => {
  const d = value ? new Date(value) : null;
  return d && !isNaN(d.getTime())
    ? d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      })
    : '';
};

// the database holds both kHz (300) and Hz (300000)
export const formatRate = (rate: number | null | undefined) =>
  rate ? `${+(rate >= 1000 ? rate / 1000 : rate).toFixed(1)} kHz` : '';

export const fileFacts = (file: any) => {
  const experiment = file.experiment || {};
  const animal = [file.subject?.strain?.name, file.subject?.sex].filter(Boolean).join(' · ');
  const format = /\.(wav|flac|mp3)$/i.exec(file.name || '')?.[1].toUpperCase();
  return [
    { label: 'Protocol', value: experiment.protocol?.name, chip: 'teal' },
    { label: 'Animal', value: animal, chip: 'red' },
    { label: 'Species', value: file.species?.name },
    { label: 'Date', value: formatDate(experiment.date) },
    { label: 'Format', value: format },
    { label: 'Sampling rate', value: formatRate(experiment.sampling_rate) },
    { label: 'Bit depth', value: experiment.bit_depth ? `${experiment.bit_depth} bits` : '' },
  ].map((fact) => ({ ...fact, value: fact.value || 'N/A' }));
};

// Count a download, then open the file whatever happens.
export const countDownload = async (file: any, link: string) => {
  try {
    const { data } = await axios.patch(`${useApiBaseUrl()}/file/${file.id}/`, {
      downloads: 'increment',
    });
    file.downloads = data.downloads;
  } catch {
    // the count is not worth stopping the download
  } finally {
    window.open(link, '_blank');
  }
};
