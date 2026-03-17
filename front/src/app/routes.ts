import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./components/DashboardPage";
import { CamerasPage } from "./components/CamerasPage";
import { IncidentsPage } from "./components/IncidentsPage";
import { RiskMapPage } from "./components/RiskMapPage";
import { AnalyticsPage } from "./components/AnalyticsPage";
import { EnvironmentalPage } from "./components/EnvironmentalPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "cameras", Component: CamerasPage },
      { path: "incidents", Component: IncidentsPage },
      { path: "risk-map", Component: RiskMapPage },
      { path: "analytics", Component: AnalyticsPage },
      { path: "environmental", Component: EnvironmentalPage },
    ],
  },
]);
