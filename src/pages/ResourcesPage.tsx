import type { CampusState, ResourceItem } from '../types';
import { getCourseCode } from '../utils/campus';
import { EmptyState, PageHeader } from '../components/UiPrimitives';

interface ResourcesPageProps {
  state: CampusState;
  onAddResource: () => void;
  onEditResource: (resource: ResourceItem) => void;
  onDeleteResource: (resource: ResourceItem) => void;
}

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ResourcesPage({
  state,
  onAddResource,
  onEditResource,
  onDeleteResource,
}: ResourcesPageProps) {
  return (
    <div>
      <PageHeader
        title="Resources"
        subtitle="Books, lectures and past papers."
        action={
          <button
            type="button"
            onClick={onAddResource}
            className="btn-primary px-3.5 py-2 rounded-[10px] font-semibold whitespace-nowrap shrink-0"
          >
            ＋ Add resource
          </button>
        }
      />

      <div
        className="rounded-2xl p-4 border"
        style={{ backgroundColor: 'var(--s1)', borderColor: 'var(--bd)', boxShadow: 'var(--sh)' }}
      >
        {state.res.length ? (
          state.res.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2.5 py-2.5 border-b last:border-b-0"
              style={{ borderColor: 'var(--bd)' }}
            >
              <span
                className="text-[0.75rem] px-2 py-0.5 rounded-full capitalize shrink-0"
                style={{ backgroundColor: 'var(--s2)', color: 'var(--mu)' }}
              >
                {item.kind}
              </span>
              <div className="flex-1 min-w-0">
                {isSafeHttpUrl(item.url) ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold block truncate hover:underline"
                    style={{ color: 'var(--ac)' }}
                  >
                    {item.title}
                  </a>
                ) : (
                  <div className="font-semibold truncate">{item.title}</div>
                )}
                <div className="text-[0.82rem]" style={{ color: 'var(--mu)' }}>
                  {getCourseCode(state.courses, item.courseId)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEditResource(item)}
                className="px-2.5 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                style={{ backgroundColor: 'var(--s2)', borderColor: 'var(--bd)' }}
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDeleteResource(item)}
                aria-label={`Delete ${item.title}`}
                className="px-2 py-1 text-[0.82rem] font-semibold rounded-[10px] border hover:border-[var(--ac)]"
                style={{
                  backgroundColor: 'var(--s2)',
                  borderColor: 'var(--bd)',
                  color: 'var(--er)',
                }}
              >
                ✕
              </button>
            </div>
          ))
        ) : (
          <EmptyState message="Save links and files you reuse." />
        )}
      </div>
    </div>
  );
}
