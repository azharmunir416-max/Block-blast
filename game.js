function checkGameOver() {
  const active = trayPieces.filter(p => !p.used);
  if (active.length === 0) return;

  const canMove = active.some(p => {
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(p.shape, r, c)) return true;
      }
    }
    return false;
  });

  if (!canMove) {
    localStorage.removeItem('bb_save');
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBest').textContent = best;
    document.getElementById('modal').style.display = 'flex';
  }
}
