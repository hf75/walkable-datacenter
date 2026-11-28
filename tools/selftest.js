// Selbsttest – im Browser in der Konsole ausführen:  await import('/tools/selftest.js').then(m => m.run())
export function run() {
  const app = window.rzApp;
  const out = {};
  out.moduleErrors = app.moduleErrors.map(e => `${e.name}: ${e.error}`);
  const ids = new Set(app.hotspots.list.filter(h => h.kind === 'info').map(h => h.id));
  const content = app.content.hotspots;
  out.hotspotsPlaced = ids.size;
  out.contentEntries = Object.keys(content).length;
  out.placedWithoutText = [...ids].filter(id => !content[id]);
  out.textWithoutPlacement = Object.keys(content).filter(id => !ids.has(id));
  out.diagramsMissing = Object.entries(content).filter(([, c]) => c.diagram && !app.content.diagrams[c.diagram]).map(([id, c]) => `${id}->${c.diagram}`);
  out.relatedMissing = Object.entries(content).flatMap(([id, c]) => (c.related || []).filter(r => !content[r]).map(r => `${id}->${r}`));
  out.tourStations = app.tour.stations.length;
  out.tourTextsMissing = app.tour.stations.filter(s => !app.content.tour[s.id]).map(s => s.id);
  out.tourMainMissing = app.tour.stations.filter(s => s.main && !ids.has(s.main)).map(s => `${s.id}:${s.main}`);
  out.quiz = app.content.quiz.length;
  out.quizBad = app.content.quiz.filter(q => !q.options || !q.options.de || !q.options.en || q.options.de.length !== q.options.en.length || q.correct == null || q.correct >= q.options.de.length).map(q => q.id);
  out.glossary = Object.keys(app.content.glossary).length;
  out.locations = app.locations.length;
  out.atlas = app.kit.atlas.stats();
  out.signPages = app.kit.signAtlas.pages.length;
  out.zones = [...app.zones.values()].map(z => {
    let tris = 0, meshes = 0;
    z.group.traverse(o => { if (o.isMesh) { meshes++; const g = o.geometry; const n = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0); tris += n * (o.isInstancedMesh ? o.count : 1) * (g.isInstancedBufferGeometry ? (g.instanceCount || 1) : 1); } });
    return `${z.name}: ${meshes} meshes, ${Math.round(tris / 1000)}k tris`;
  });
  console.table(out.zones);
  return out;
}
