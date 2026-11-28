/* Turns the icon names used in the .json config files into react-icons components.
   To use a new icon: import it here, add it to ICONS, then write its name in the .json file. */
import {
  LuBrain,
  LuBuilding2,
  LuCalendarCheck,
  LuClipboardCheck,
  LuHeadset,
  LuMegaphone,
  LuReceipt,
  LuShieldCheck,
  LuTrendingUp,
  LuTriangleAlert,
  LuWorkflow,
} from 'react-icons/lu'
import AGENT_ICON_NAMES from './agent-icons.json'

const ICONS = {
  LuBrain,
  LuBuilding2,
  LuCalendarCheck,
  LuClipboardCheck,
  LuHeadset,
  LuMegaphone,
  LuReceipt,
  LuShieldCheck,
  LuTrendingUp,
  LuTriangleAlert,
  LuWorkflow,
}

// an unknown name shows the warning triangle instead of breaking the page
export const iconByName = (name) => ICONS[name] ?? LuTriangleAlert

export const agentIcon = (id) => iconByName(AGENT_ICON_NAMES[id])
