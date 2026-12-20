import { lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router';
import TripHeader from './components/layout/TripHeader';
import AppLayout from './components/layout/AppLayout';

// 各頁面按需載入
const ItineraryPage = lazy(() => import('./pages/itinerary/ItineraryPage'));
const TodoLayout = lazy(() => import('./pages/todo/TodoLayout'));
const TodoListTab = lazy(() => import('./pages/todo/TodoListTab'));
const EntryQrPage = lazy(() => import('./pages/entry/EntryQrPage'));
const KixGuide = lazy(() => import('./pages/transit/KixGuide'));
const UsjPage = lazy(() => import('./pages/usj/UsjPage'));
const CheckinPage = lazy(() => import('./pages/checkin/CheckinPage'));
const MapPage = lazy(() => import('./pages/map/MapPage'));
const IdeasPage = lazy(() => import('./pages/ideas/IdeasPage'));
const BookingPage = lazy(() => import('./pages/booking/BookingPage'));
const StayPage = lazy(() => import('./pages/stay/StayPage'));
const ReferencesPage = lazy(() => import('./pages/references/ReferencesPage'));
const TransitLayout = lazy(() => import('./pages/transit/TransitLayout'));
const RouteTab = lazy(() => import('./pages/transit/RouteTab'));
const AirportTab = lazy(() => import('./pages/transit/AirportTab'));
const LinesTab = lazy(() => import('./pages/transit/LinesTab'));

// 使用 Hash 路由（#/itinerary）：靜態空間直接部署、不需要伺服器設定
export const router = createHashRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { path: 'entry-qr', element: <EntryQrPage />, handle: { title: '日本入境' } },
      { index: true, element: <Navigate to="/itinerary" replace /> },
      { path: 'itinerary', element: <ItineraryPage />, handle: { title: '行程' } },
      {
        path: 'todo',
        element: <TodoLayout />,
        handle: { title: '待辦與行李' },
        children: [
          { index: true, element: <TodoListTab /> },
          // 舊網址：已搬家或合併的子分頁
          { path: 'usj', element: <Navigate to="/usj" replace /> },
          { path: 'flight', element: <Navigate to="/booking" replace /> },
          { path: 'stay', element: <Navigate to="/stay" replace /> },
          { path: 'entry', element: <Navigate to="/entry-qr" replace /> },
          { path: '*', element: <Navigate to="/todo" replace /> }
        ]
      },
      { path: 'kix', element: <><TripHeader /><KixGuide expanded /></>, handle: { title: '關西機場' } },
      { path: 'tax-free', element: <iframe title="免稅專區" src="./tax-free.html" style={{ width: '100%', height: 'calc(100dvh - 100px)', border: 0, display: 'block' }} />, handle: { title: '免稅專區' } },
      { path: 'usj', element: <UsjPage />, handle: { title: '環球影城' } },
      { path: 'checkin', element: <CheckinPage />, handle: { title: '打卡' } },
      { path: 'map', element: <MapPage />, handle: { title: '地圖' } },
      { path: 'ideas', element: <IdeasPage />, handle: { title: '收集箱' } },
      {
        path: 'transit',
        element: <TransitLayout />,
        handle: { title: '交通' },
        children: [
          { index: true, element: <RouteTab /> },
          { path: 'airport', element: <AirportTab /> },
          { path: 'lines', element: <LinesTab /> }
        ]
      },
      { path: 'booking', element: <BookingPage />, handle: { title: '機票' } },
      { path: 'stay', element: <StayPage />, handle: { title: '住宿' } },
      { path: 'references', element: <ReferencesPage />, handle: { title: '參考' } },
      { path: '*', element: <Navigate to="/itinerary" replace /> }
    ]
  }
]);
