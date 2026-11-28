/* Pointing at (or tabbing into) a row lights up its agent on the graph. */
export const spotlightProps = (actions, agentId) => ({
  onPointerEnter: () => actions.spotlight(agentId),
  onPointerLeave: () => actions.spotlight(null),
  onFocus: () => actions.spotlight(agentId),
  onBlur: () => actions.spotlight(null),
})
