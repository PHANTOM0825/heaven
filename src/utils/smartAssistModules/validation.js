export function checkConsistency(form) {
  if (form.mood >= 8 && form.stress >= 8) {
    return "You've reported a high mood but also high stress. Is this a 'good stress' (like excitement), or would you like to adjust your entries?";
  }
  if (form.mood >= 8 && form.anxiety >= 8) {
    return "High mood combined with high anxiety is unusual. Double-check your sliders.";
  }
  if (form.sleep < 4 && form.energy >= 9) {
    return "Very low sleep with very high energy? You might be running on adrenaline.";
  }
  return null;
}
