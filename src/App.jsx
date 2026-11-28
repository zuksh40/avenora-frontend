import { useState } from 'react'
import AgentSwitcher from './components/AgentSwitcher.jsx'
import BrainCanvas from './components/BrainCanvas.jsx'
import Brand from './components/Brand.jsx'
import ControlPanel from './components/ControlPanel.jsx'
import AgentDrawer from './components/drawer/AgentDrawer.jsx'
import Footer from './components/Footer.jsx'
import Funnel from './components/Funnel.jsx'
import InboxDock from './components/inbox/InboxDock.jsx'
import KpiBar from './components/KpiBar.jsx'
import Toast from './components/Toast.jsx'
import Tooltip from './components/Tooltip.jsx'
import { createBrain } from './engine/createBrain.js'
import { BrainContext } from './hooks/useBrain.js'

export default function App() {
  const [brain] = useState(createBrain)

  return (
    <BrainContext value={brain}>
      <BrainCanvas />
      <Brand />
      <ControlPanel />
      <InboxDock />
      <KpiBar />
      <AgentDrawer />
      <AgentSwitcher />
      <Funnel />
      <Footer />
      <Tooltip />
      <Toast />
    </BrainContext>
  )
}
