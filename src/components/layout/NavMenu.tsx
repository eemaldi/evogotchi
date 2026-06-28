import { APP_VIEWS, type AppView } from '../../views/viewTypes';

export interface NavMenuProps {
  activeView: AppView;
  onSelect: (view: AppView) => void;
}

export function NavMenu({ activeView, onSelect }: NavMenuProps) {
  return (
    <nav data-testid="nav-menu" style={{ display: 'flex', gap: '0.5rem' }}>
      {APP_VIEWS.map((view) => (
        <button
          key={view.id}
          type="button"
          aria-current={view.id === activeView ? 'page' : undefined}
          onClick={() => onSelect(view.id)}
        >
          {view.label}
        </button>
      ))}
    </nav>
  );
}
