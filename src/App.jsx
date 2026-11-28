import { useState } from 'react'
import AgentHoverCard from './components/AgentHoverCard.jsx'
import AgentSwitcher from './components/AgentSwitcher.jsx'
import BrainCanvas from './components/BrainCanvas.jsx'
import Brand from './components/Brand.jsx'
import AgentDrawer from './components/drawer/AgentDrawer.jsx'
import Footer from './components/Footer.jsx'
import Funnel from './components/Funnel.jsx'
import InboxDock from './components/inbox/InboxDock.jsx'
import KpiBar from './components/KpiBar.jsx'
import RightDock from './components/RightDock.jsx'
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
      <RightDock />
      <InboxDock />
      <KpiBar />
      <AgentDrawer />
      <AgentSwitcher />
      <Funnel />
      <Footer />
      <Tooltip />
      <AgentHoverCard />
      <Toast />
    </BrainContext>
  )
}
