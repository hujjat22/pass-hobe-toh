export const read = (n) => JSON.parse(n.content)
export function courseStatus(c) {
  const left = Math.floor(c.total * (100 - c.required) / 100) - c.missed
  const need = c.target - c.earned
  let rank = left < 0 ? 0 : left <= 1 || need > c.finalOutOf ? 1 : left <= 3 || need > c.finalOutOf * 0.8 ? 2 : 3
  return { left, need, rank, priority: ['Below target', 'High', 'Medium', 'Low'][rank],
    attendance: left < 0 ? 'Below required attendance' : `You can miss ${left} more`,
    final: need <= 0 ? 'Target already reached' : need > c.finalOutOf ? 'Target not reachable' : `Need ${need}/${c.finalOutOf} in final` }
}
