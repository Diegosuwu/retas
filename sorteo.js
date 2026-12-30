function puntos(equipo) {
  return equipo.reduce((total, jugador) => total + jugador.nivel, 0)
}

function sortear(lista, equilibrar) {
  const jugadores = lista.slice()
  for (let i = jugadores.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const auxiliar = jugadores[i]
    jugadores[i] = jugadores[j]
    jugadores[j] = auxiliar
  }

  const cambio = jugadores.length % 2 ? jugadores.pop() : null
  const mitad = jugadores.length / 2
  let rojos = jugadores.slice(0, mitad)

  if (equilibrar && mitad > 0) {
    const total = puntos(jugadores)
    let diferencia = Infinity
    // El primero va de rojo. Invertir los colores daría el mismo partido.
    function probar(equipo, inicio) {
      if (equipo.length === mitad) {
        const distancia = Math.abs(total - 2 * puntos(equipo))
        if (distancia < diferencia) {
          diferencia = distancia
          rojos = equipo
        }
        return
      }
      for (let i = inicio; i < jugadores.length; i++) {
        if (diferencia === total % 2) break
        probar([...equipo, jugadores[i]], i + 1)
      }
    }
    probar([jugadores[0]], 1)
  }

  const blancos = jugadores.filter(jugador => !rojos.includes(jugador))
  return { rojos, blancos, cambio }
}
