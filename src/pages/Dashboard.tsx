import { MapContainer } from "@/components/Dashboard/MapContainer";
import { InfoPanel } from "@/components/Dashboard/InfoPanel";

export default function Dashboard() {
  return (
    <div className="flex h-full">
      <div className="flex-1 min-w-0">
        <MapContainer />
      </div>
      <InfoPanel />
    </div>
  );
}