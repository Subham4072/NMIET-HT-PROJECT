import { useState } from "react";
import { useSensorData, SoldierVitals } from "../hooks/useSensorData";

export default function SoldierHealth() {
  const soldiers = useSensorData();
  const [selectedSoldier, setSelectedSoldier] = useState<SoldierVitals | null>(null);

  // Pick the first soldier as default
  const activeSoldier = selectedSoldier || soldiers[0];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Soldier Health Monitoring</h1>
          <p className="text-muted-foreground">Real-time biometric tracking and alerts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Soldier List */}
        <div className="border rounded-lg p-4">
          {soldiers.map((soldier) => (
            <div
              key={soldier.id}
              onClick={() => setSelectedSoldier(soldier)}
              className={`p-3 rounded-lg border cursor-pointer ${
                activeSoldier?.id === soldier.id ? "bg-gray-100" : ""
              }`}
            >
              <div className="font-medium">{soldier.name}</div>
              <p>❤️ {soldier.heartRate} bpm</p>
              <p>🌡️ {soldier.temperature.toFixed(1)} °F</p>
              <p>🫁 {soldier.oxygenSaturation} %</p>
            </div>
          ))}
        </div>

        {/* Detailed Vitals */}
        {activeSoldier && (
          <div className="lg:col-span-2 border rounded-lg p-4">
            <h2 className="text-xl font-bold mb-4">
              {activeSoldier.name} - Vitals
            </h2>
            <p>❤️ Heart Rate: {activeSoldier.heartRate} bpm</p>
            <p>🌡️ Temperature: {activeSoldier.temperature.toFixed(1)} °F</p>
            <p>🫁 Oxygen Saturation: {activeSoldier.oxygenSaturation} %</p>
            <p>📅 Last Update: {activeSoldier.lastUpdate}</p>
          </div>
        )}
      </div>
    </div>
  );
}
