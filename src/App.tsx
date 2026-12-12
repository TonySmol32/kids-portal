import { PortalApp } from "./components/PortalApp";

/**
 * ЛУГАКОМ ДЕТЯМ — статическая сборка.
 * Ни сервера, ни API, ни базы данных: всё состояние живёт в LocalStorage
 * браузера, единственная внешняя зависимость — встроенный плеер с серией.
 */
export default function App() {
  return <PortalApp />;
}
