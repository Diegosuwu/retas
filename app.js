const $ = selector => document.querySelector(selector)
const ejemplo = [
  ['Diego', 3], ['Chuy', 4], ['Pau', 5], ['Güero', 2], ['Fer', 3],
  ['Chino', 4], ['Vale', 2], ['Toño', 3], ['Dani', 4], ['Rulo', 2]
].map(([nombre, nivel]) => ({ nombre, nivel }))

let anterior
try {
  anterior = JSON.parse(localStorage.getItem('retas-v1'))
} catch { /* También funciona con el almacenamiento desactivado. */ }
let lista = anterior?.lista ?? ejemplo.slice()
$('#parejos').checked = anterior?.parejos ?? true

const posiciones = {
  1: [[24,50]],
  2: [[12,50],[36,50]],
  3: [[10,50],[34,25],[34,75]],
  4: [[10,50],[25,24],[25,76],[40,50]],
  5: [[10,50],[24,24],[24,76],[40,34],[40,66]],
  6: [[9,50],[25,19],[25,50],[25,81],[41,30],[41,70]],
  7: [[9,50],[24,19],[24,50],[24,81],[41,19],[41,50],[41,81]]
}

function colocar(equipo, color) {
  $('#pts-' + color).textContent = puntos(equipo) + ' pts'
  equipo.forEach((jugador, i) => {
    const ficha = $('#camisa').content.firstElementChild.cloneNode(true)
    const [x, y] = posiciones[equipo.length][i]
    ficha.style.left = (color === 'rojos' ? x : 100 - x) + '%'
    ficha.style.top = y + '%'
    ficha.classList.add(color)
    ficha.querySelector('text').textContent = lista.findIndex(j => j.nombre === jugador.nombre) + 1
    ficha.querySelector('span').textContent = jugador.nombre
    ficha.title = jugador.nombre
    $('#jugadores').append(ficha)
  })
}

let texto = ''
function repartir(partido) {
  const parejos = $('#parejos').checked
  partido ??= sortear(lista, parejos)
  const { rojos, blancos, cambio } = partido
  const n = rojos.length
  $('#jugadores').replaceChildren()
  $('#formato').textContent = n ? n + ' vs ' + n : 'vs'
  $('#copiar').disabled = !n
  $('#sortear').disabled = lista.length < 3
  $('#copiar span').textContent = 'Copiar equipos'
  colocar(rojos, 'rojos')
  colocar(blancos, 'blancos')
  const suplente = cambio ? 'Cambio: ' + cambio.nombre : ''
  $('#cambio').textContent = n ? suplente : 'Anota al menos a dos para empezar.'
  const nombres = equipo => equipo.map(j => j.nombre).join(', ')
  texto = [`🔴 Rojos: ${nombres(rojos)}`, `⚪ Blancos: ${nombres(blancos)}`, suplente]
    .filter(Boolean).join('\n')
  try {
    localStorage.setItem('retas-v1', JSON.stringify({ lista, partido, parejos }))
  } catch { /* Sin permiso para guardar, la reta dura hasta cerrar la pestaña. */ }
}

function actualizar(partido) {
  $('ol').replaceChildren()
  $('#cuenta').textContent = lista.length + ' / 14'
  $('#limpiar').textContent = lista.length ? 'Vaciar lista' : 'Usar ejemplo'
  $('#aviso').textContent = ''
  lista.forEach((jugador, i) => {
    const fila = document.createElement('li')
    fila.innerHTML = '<small></small><b></b><div class="nivel"></div><button class="quitar">×</button>'
    fila.querySelector('small').textContent = String(i + 1).padStart(2, '0')
    fila.querySelector('b').textContent = jugador.nombre
    for (let nivel = 1; nivel <= 5; nivel++) {
      const barra = document.createElement('button')
      barra.title = `${jugador.nombre} · Nivel ${nivel}`
      barra.setAttribute('aria-label', barra.title)
      barra.setAttribute('aria-pressed', nivel === jugador.nivel)
      barra.classList.toggle('llena', nivel <= jugador.nivel)
      barra.onclick = () => {
        lista[i] = { nombre: jugador.nombre, nivel }
        actualizar()
        $('ol').children[i].querySelector('[aria-pressed="true"]').focus({ preventScroll: true })
      }
      fila.querySelector('.nivel').append(barra)
    }
    const quitar = fila.querySelector('.quitar')
    quitar.setAttribute('aria-label', 'Quitar a ' + jugador.nombre)
    quitar.onclick = () => {
      lista.splice(i, 1)
      actualizar()
    }
    $('ol').append(fila)
  })
  repartir(partido)
}

$('form').onsubmit = evento => {
  evento.preventDefault()
  const nuevos = $('#nombre').value.split(',').map(n => n.trim()).filter(Boolean)
  const todos = [...lista.map(j => j.nombre), ...nuevos]
  let error = ''
  if (!nuevos.length) error = 'Escribe un nombre.'
  else if (todos.length > 14) error = 'Caben hasta 14 jugadores.'
  else if (nuevos.some(n => n.length > 18)) error = 'Usa un apodo de hasta 18 caracteres.'
  else if (new Set(todos.map(n => n.toLowerCase())).size !== todos.length) {
    error = 'Hay un nombre repetido. Prueba con un apodo.'
  }
  if (error) {
    $('#aviso').textContent = error
    return
  }
  lista.push(...nuevos.map(nombre => ({ nombre, nivel: 3 })))
  $('#nombre').value = ''
  $('#nombre').focus()
  actualizar()
}

$('#limpiar').onclick = () => {
  if (lista.length && !confirm('¿Vaciar la lista de jugadores?')) return
  lista = lista.length ? [] : ejemplo.slice()
  actualizar()
  $('#nombre').focus()
}
$('#sortear').onclick = () => repartir()
$('#parejos').onchange = () => repartir()
$('#copiar').onclick = async () => {
  try {
    await navigator.clipboard.writeText(texto)
    $('#copiar span').textContent = '¡Copiado!'
  } catch {
    prompt('Copia los equipos para el grupo', texto)
  }
}
actualizar(anterior?.partido)
