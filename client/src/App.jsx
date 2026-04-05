import { useState } from 'react';
import Layout from './components/Layout';
import ActiveTrades from './components/ActiveTrades';
import TradeHistory from './components/TradeHistory';
import Settings from './components/Settings';
import WebhookEvents from './components/WebhookEvents';

const VIEWS = {
  trades: ActiveTrades,
  history: TradeHistory,
  webhooks: WebhookEvents,
  settings: Settings,
};

export default function App() {
  const [view, setView] = useState('trades');
  const View = VIEWS[view];

  return (
    <Layout activeView={view} onNavigate={setView}>
      <View />
    </Layout>
  );
}
