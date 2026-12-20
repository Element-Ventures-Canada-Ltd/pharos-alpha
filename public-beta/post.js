/* Handling: Unclassified — public · Element Ventures (Canada) Ltd. · PHAROS Public Beta 1.0 */
// Runs last: joins lead times, signals and returns into screens built earlier, then draws.
window.REL = { home: [['Stakeholder map', 'stake'], ['Return from taking part', 'alpha']], cases: [['Late lines', 'late']], run: [['Late lines', 'late']], ops: [['Late lines', 'late']], late: [['Cases', 'cases']], watchtower: [['Backtest', 'backtest']], rule: [['Backtest', 'backtest']], backtest: [['Watchtower', 'watchtower']], forecast: [['By fiscal quarter', 'quarters'], ['Stakeholder map', 'stake']], quarters: [['Funding forecast', 'forecast'], ['Stakeholder map', 'stake']], stake: [['Funding forecast', 'forecast'], ['By fiscal quarter', 'quarters']], impact: [['Return from taking part', 'alpha']], cfo: [['Return from taking part', 'alpha']], capital: [['Return from taking part', 'alpha']], alpha: [['Impact', 'impact']] };
if (window.LEAD && typeof RUNS !== 'undefined') { const sl = r => { const x = LEAD.by[r[9]], run = ENG.runs.find(y => y.l.id === r[9]); return (run && run.cleared ? 1e4 : 0) + (x ? x.slack : 999); }; RUNS.sort((a, b) => sl(a) - sl(b)); RUNS.forEach(r => { const x = LEAD.by[r[9]]; if (x && !r._lead) { r._lead = 1; r[3] = r[3] + ' · ' + (x.status === 'late' ? '<b style="color:#D0021B">late by ' + Math.round(-x.slack) + ' mo</b>' : x.status === 'on time' ? x.slack.toFixed(0) + ' mo slack' : '<b style="color:#051C2C">order now</b>'); } }); }
if (!window.__regDates) { const D = {}; REG.o.forEach(o => { if (o.a) D[o.a] = (D[o.a] || 0) + 1; }); window.__regDates = Object.keys(D).sort().reverse().slice(0, 34).reverse().map(d => D[d]); }
render();

if (window.PD && PD.counts) { PD.counts.links = REG.l.length; PD.counts.objects = REG.o.length; }
render();
