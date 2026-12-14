import { useTripStore } from '../../stores/tripStore';
import { tripRangeText } from '../../utils/date';
import UsjTab from '../todo/UsjTab';

/** 環球影城（獨立頁，放在「更多」） */
export default function UsjPage() {
  const trip = useTripStore((s) => s.trip);
  return (
    <>
      <header className="page-head">
        <h1 className="page-title">環球影城</h1>
        <div className="page-sub">{trip.name} · {tripRangeText(trip)}</div>
      </header>
      <main className="content content--usj">
        <UsjTab />
      </main>
    </>
  );
}
