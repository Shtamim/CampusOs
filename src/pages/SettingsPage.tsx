import type { CampusState, ThemeMode } from '../types';
import { ACCENT_HUES } from '../utils/campus';
import { PageHeader } from '../components/UiPrimitives';

interface SettingsPageProps {
  state: CampusState;
  onChangeHue: (hue: number) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onRequestReset: () => void;
}

export function SettingsPage({
  state,
  onChangeHue,
  onChangeTheme,
  onExportJson,
  onImportJson,
  onRequestReset,
}: SettingsPageProps) {
  return (
    <div>
      <PageHeader title="Settings" subtitle="Make CampusOS yours." />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-3">Accent colour</h2>
          <div className="flex flex-wrap gap-2.5">
            {ACCENT_HUES.map((hue) => {
              const selected = state.cfg.h === hue;
              return (
                <button
                  key={hue}
                  type="button"
                  onClick={() => onChangeHue(hue)}
                  aria-label={`Accent hue ${hue}`}
                  className="w-9 h-9 rounded-full border-[3px] transition-transform hover:scale-105"
                  style={{
                    backgroundColor: `hsl(${hue} 80% 56%)`,
                    borderColor: 'var(--s1)',
                    boxShadow: selected ? '0 0 0 3px var(--tx)' : '0 0 0 2px var(--bd)',
                  }}
                />
              );
            })}
          </div>

          <h2 className="font-display text-[1.15rem] font-bold mt-5 mb-2.5">Appearance</h2>
          <div className="flex flex-wrap gap-1.5">
            {(['auto', 'light', 'dark'] as const).map((mode) => {
              const active = state.cfg.t === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeTheme(mode)}
                  className={`px-3.5 py-1.5 rounded-full border text-[0.9rem] font-medium capitalize ${
                    active ? 'btn-primary border-transparent' : ''
                  }`}
                  style={
                    active ? undefined : { backgroundColor: 'var(--s1)', borderColor: 'var(--bd)' }
                  }
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </section>

        <section
          className="rounded-2xl p-4 border"
          style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
        >
          <h2 className="font-display text-[1.15rem] font-bold mb-2">Your data</h2>
          <p className="text-[0.85rem] mb-4" style={{ color: 'var(--mu)' }}>
            Stored only in this browser.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportJson}
              className="px-3.5 py-2 rounded-[10px] font-semibold border hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              Export JSON
            </button>
            <label
              className="px-3.5 py-2 rounded-[10px] font-semibold border cursor-pointer hover:border-[var(--ac)]"
              style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
            >
              Import
              <input
                type="file"
                accept=".json"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportJson(file);
                  e.currentTarget.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={onRequestReset}
              className="px-3.5 py-2 rounded-[10px] font-semibold border hover:border-[var(--ac)]"
              style={{
                backgroundColor: 'var(--s2)',
                borderColor: 'var(--bd)',
                color: 'var(--er)',
              }}
            >
              Reset
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
