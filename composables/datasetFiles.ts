// The files of a dataset as its pages show them. The recording session of a file is in the
// metadata of the dataset, found by the name of its first file.
const HIDDEN = ['name', 'animals_housing', 'context_number_of_animals'];

export function datasetFiles(dataset: any, apiBaseUrl: string): any[] {
  const sessions: any[] = dataset?.metadata?.dataset?.recording_session_list ?? [];
  const byName = new Map(sessions.map((s) => [s.file_list?.[0]?.name, s]));
  // the images are served next to the API
  const media = (path?: string | null) =>
    !path ? null : path.startsWith('http') ? path : apiBaseUrl.replace(/\/api\/?$/, '') + path;
  const unique = (values: any[]) => [...new Set(values.filter(Boolean).map(String))];

  return (dataset?.files ?? []).map((file: any) => {
    const session = byName.get(file.name);
    return {
      ...file,
      spectrogram_url: media(file.spectrogram),
      plot_url: media(file.plot),
      session: session && {
        name: session.name,
        chips: unique(
          Object.entries(session.protocol ?? {})
            .filter(([key]) => !HIDDEN.includes(key))
            .map(([, value]) => value)
        ),
        animal_profiles: unique(
          [session.animal_profiles ?? []].flat().map((p: any) => p?.strain?.name || p?.name)
        ),
      },
    };
  });
}
