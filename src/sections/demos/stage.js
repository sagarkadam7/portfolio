// The papers and the hotel talk through this. A paper says what should be true ("the gate is open"), the hotel makes
// it happen, and what you press in the hotel comes back to the paper that is out.
export function createStage() {
  const wish = {};
  const ears = new Set();
  const stage = {
    hotel: null, // the running hotel, once it has loaded
    crowd: null, // the 52 people, who also exist where the hotel can't be drawn
    calm: false, // less motion: the hotel is drawn once per change instead of all the time
    finder: null, // the element that frames the part being read
    target: null,
    set(changes) {
      Object.assign(wish, changes);
      stage.hotel?.set(changes);
      if (changes.mood) stage.onMood?.(changes.mood);
      stage.redraw?.();
    },
    open(hotel) {
      stage.hotel = hotel;
      hotel.set(wish);
    },
    // Frame a part of the hotel: { from, to, reads, bad }, or null.
    look(target) {
      stage.target = target;
      stage.redraw?.();
    },
    press: (what) => [...ears].some((hear) => hear(what)),
    listen(hear) {
      ears.add(hear);
      return () => ears.delete(hear);
    },
  };
  return stage;
}
