// Satu loop frame untuk semua section pin (menghindari banyak listener scroll).
type Fn = () => void;
const subs = new Set<Fn>();
export const onFrame = (fn: Fn) => {
  subs.add(fn);
  return () => { subs.delete(fn); };
};
export const tick = () => subs.forEach((f) => f());