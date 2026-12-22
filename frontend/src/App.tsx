import { AircraftPanel } from './aircraft/AircraftPanel';
import { AuthDialog } from './auth/AuthDialog';
import { LoadDialog } from './configuration/LoadDialog';
import { LoadsDialog } from './configuration/LoadsDialog';
import { SaveDialog } from './configuration/SaveDialog';
import { Header } from './Header';
import { CatalogDialog } from './items/CatalogDialog';
import { useAppSelector } from './store/store';
import { LoadsTable } from './summary/LoadsTable';
import { SummaryPanel } from './summary/SummaryPanel';
import { useSummary } from './summary/useSummary';

export function App() {
  const summary = useSummary();
  return (
    <>
      <div className="app">
        <Header />
        <main className="workspace">
          <AircraftPanel summary={summary.data} />
          <SummaryPanel query={summary} />
        </main>
        <LoadsTable summary={summary.data} />
      </div>
      <CurrentDialog />
    </>
  );
}

function CurrentDialog() {
  const dialog = useAppSelector((state) => state.dialog);
  switch (dialog?.type) {
    case undefined:
      return null;
    case 'loads':
      return (
        <LoadsDialog
          stationId={dialog.stationId}
          parentIndex={dialog.parentIndex}
        />
      );
    case 'auth':
      return <AuthDialog next={dialog.next} />;
    case 'save':
      return <SaveDialog />;
    case 'load':
      return <LoadDialog />;
    case 'catalog':
      return <CatalogDialog />;
  }
}
