import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { useTripStore } from '../../stores/tripStore';
import { tripRangeText } from '../../utils/date';
import { PageLoader } from '../../components/common/GlobalLoading';

/** 待辦與行李（班機、入國登記、住宿已有獨立頁；環球影城移到「更多」） */
export default function TodoLayout() {
  const trip = useTripStore((s) => s.trip);
  return (
    <>
      <header className="page-head">
        <h1 className="page-title">待辦與行李</h1>
        <div className="page-sub">{trip.name} · {tripRangeText(trip)}</div>
      </header>
      <main className="content content--todo">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
