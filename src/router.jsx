import { lazy } from 'react';
import { createHashRouter, Navigate } from 'react-router';
import AppLayout from './components/layout/AppLayout';

// 各頁面按需載入
const ItineraryPage = lazy(() => import('./pages/itinerary/ItineraryPage'));
const TodoLayout = lazy(() => import('./pages/todo/TodoLayout'));
const TodoListTab = lazy(() => import('./pages/todo/TodoListTab'));
const FlightTab = lazy(() => import('./pages/todo/FlightTab'));
const EntryTab = lazy(() => import('./pages/todo/EntryTab'));
const EntryQrPage = lazy(() => import('./pages/entry/EntryQrPage'));
const StayTab = lazy(() => import('./pages/todo/StayTab'));
const BagTab = lazy(() => import('./pages/todo/BagTab'));
const UsjTab = lazy(() => import('./pages/todo/UsjTab'));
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
      { path: 'entry-qr', element: <EntryQrPage />, handle: { title: '日本入境 QR Code' } },
      { index: true, element: <Navigate to="/itinerary" replace /> },
      { path: 'itinerary', element: <ItineraryPage />, handle: { title: '行程' } },
      {
        path: 'todo',
        element: <TodoLayout />,
        handle: { title: '待辦與清單' },
        children: [
          { index: true, element: <TodoListTab /> },
          { path: 'flight', element: <FlightTab /> },
          { path: 'entry', element: <EntryTab /> },
          { path: 'stay', element: <StayTab /> },
          { path: 'bag', element: <BagTab /> },
          { path: 'usj', element: <UsjTab /> }
        ]
      },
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
