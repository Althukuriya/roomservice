import { useState } from 'react';
import { Header } from './components/Header';
import { RoomServices } from './components/RoomServices';
import { FoodMenu } from './components/FoodMenu';
import { TabBar, type TabKey } from './components/TabBar';
import { useFoodOrderWindow, FOOD_WINDOW_LABEL } from './hooks/useFoodOrderWindow';

function App() {
  const [room, setRoom] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('services');
  const foodAvailable = useFoodOrderWindow();

  return (
    <div className="min-h-screen bg-paper font-sans">
      <div className="max-w-md mx-auto pb-28">
        <Header room={room || 'Guest'} />

        <div className="border-t border-sand" />

        <div className="px-5 py-4">
          <label className="block text-sm font-medium mb-2 text-ink">
            Room Number
          </label>

          <input
            type="text"
            inputMode="numeric"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="e.g. 101"
            className="w-full border border-sand rounded-xl p-3 text-lg bg-white focus:outline-none focus:ring-2 focus:ring-clay"
          />
        </div>

        <div className="border-t border-sand" />

        {activeTab === 'services' && <RoomServices room={room} />}

        {activeTab === 'food' && (
          foodAvailable ? (
            <FoodMenu room={room} />
          ) : (
            <div className="px-5 pt-10 pb-6 flex flex-col items-center text-center gap-2">
              <p className="font-display text-lg font-semibold text-ink">
                Food ordering is closed right now
              </p>
              <p className="text-sm text-ink/50 max-w-xs">
                Available daily from {FOOD_WINDOW_LABEL}. Room Services is open anytime.
              </p>
            </div>
          )
        )}
      </div>

      <TabBar
        active={activeTab}
        onChange={setActiveTab}
        foodAvailable={foodAvailable}
        foodWindowLabel={FOOD_WINDOW_LABEL}
      />
    </div>
  );
}

export default App;