// What the pages share: the files that go with a recording on its repository (images, analyses),
// and the zips, for who is signed in to /admin/ only so that robots do not take them.
import axios from 'axios';

export interface RecordFile {
  name: string;
  size: number | null;
  url: string;
}
export interface RecordInfo {
  loading: boolean;
  error: string;
  record: string;
  files: RecordFile[];
}

export const onZenodo = (file: { link?: string | null }) =>
  /^https?:\/\/(sandbox\.)?zenodo\.org\//.test(file.link || '');

export const formatSize = (bytes?: number | null) => {
  if (!bytes) return '';
  if (bytes < 1024 ** 2) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
};

export function useDatasetDownloads() {
  const apiBaseUrl = useApiBaseUrl();

  // the API says it from the session cookie of the admin
  const staff = useState('staff', () => false);
  onMounted(async () => {
    try {
      const { data } = await axios.get(`${apiBaseUrl}/staff/`, { withCredentials: true });
      staff.value = data.staff;
    } catch {
      staff.value = false;
    }
  });

  // --- the files of the Zenodo record of a file: shown to everybody ---
  const records = ref<Record<number, RecordInfo>>({});
  const loadRecord = async (file: { id: number }) => {
    records.value[file.id] = { loading: true, error: '', record: '', files: [] };
    try {
      const { data } = await axios.get(`${apiBaseUrl}/file/${file.id}/zenodo-files/`);
      records.value[file.id] = {
        loading: false,
        error: '',
        record: data.record,
        files: data.files,
      };
    } catch (error: any) {
      records.value[file.id] = {
        loading: false,
        error:
          error?.response?.status === 429
            ? 'Too many requests, try again in a minute.'
            : 'The list of files could not be read from Zenodo.',
        record: '',
        files: [],
      };
    }
  };

  // the files that go with a recording: the record without the recording itself
  const othersOf = (file: { id: number; name: string }) =>
    (records.value[file.id]?.files ?? []).filter((other) => other.name !== file.name);

  return { staff, records, loadRecord, othersOf };
}
