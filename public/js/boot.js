// The guest button stays disabled until the Build Studio iframe has finished loading its script,
// because most lobby screens read hero kits, builds and item data from it.
// If it has not answered after 8 seconds, reload it once, then let the player in anyway.
{
  const ready = () => { const b = $('guestPlay'); if (b) { b.disabled = false; b.querySelector('span')?.remove() } }
  const ok = () => world.contentWindow?.itemMeta && world.contentWindow?.kit
  let waited = 0, retried = false
  const check = () => {
    if (ok()) return ready()
    waited += 50
    if (waited >= 8000 && !retried) { retried = true; world.src = world.src.split('#')[0]; waited = 0 }
    else if (waited >= 8000 && retried) return ready()
    setTimeout(check, 50)
  }
  check()
}
