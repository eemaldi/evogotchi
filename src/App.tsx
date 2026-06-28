import { useState } from 'react';
import { NavMenu } from './components/layout/NavMenu';
import { ViewRouter } from './views/ViewRouter';
import type { AppView } from './views/viewTypes';

function App() {
  const [activeView, setActiveView] = useState<AppView>('pet');

  return (
    <div id="app-shell">
      <header id="app-header">
        <h1>Evogotchi</h1>
        <NavMenu activeView={activeView} onSelect={setActiveView} />
      </header>
      <main id="app-main">
        <ViewRouter view={activeView} />
      </main>
    </div>
  );
}

export default App;
