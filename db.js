// Única parte de la app que habla con IndexedDB
const DB = (() => {
  let base;
  const abrir = () => base ||= new Promise((ok, mal) => {
    const r = indexedDB.open('atendex', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('asistencias', {keyPath:'id'});
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { base = null; mal(r.error); };
  });
  const tx = async (modo, accion) => {
    const d = await abrir();
    return new Promise((ok, mal) => {
      const t = d.transaction('asistencias', modo);
      const r = accion(t.objectStore('asistencias'));
      t.oncomplete = () => ok(r.result);
      t.onabort = t.onerror = () => mal(t.error);
    });
  };
  return {
    todas: () => tx('readonly', s => s.getAll()),
    guardar: a => tx('readwrite', s => s.put(a)),
    borrar: id => tx('readwrite', s => s.delete(id))
  };
})();
