// Estudiante 5 · la mezcla, el acabado de cine y el audio
// recibe los cuatro sistemas y los hace pasar de uno al otro

// carga taller.js, siempre primero
await loadScript("https://cdn.jsdelivr.net/gh/" +
  "saralunarm-cpu/HYDRA-STREAM@main/taller.js")

// recibe a los cuatro estudiantes
recibir(s0, "cartografias-micro")
recibir(s1, "cartografias-media")
recibir(s2, "cartografias-social")
recibir(s3, "cartografias-macro")

// ritmo (edita)
duracion = 12    // segundos por sistema
negro = 0.35     // 0 = fundido cruzado · 0.5 = negro entre sistemas
modoCine = true  // true = blanco y negro plateado · false = color ámbar

// código patrón: transiciones (cópialo igual)
fase = () => (time / duracion) % 4
distancia = (i) => { let d = fase() - i; if (d > 2) d -= 4; if (d < -2) d += 4; return d }
suave = (x) => x * x * (3 - 2 * x)
peso = (i) => () => suave(Math.min(1, Math.max(0, (1 - Math.abs(distancia(i)) - negro / 2) / (1 - negro))))
alejar = (i) => () => 1.4 - 0.25 * distancia(i)

// mezcla: cada sistema se deforma con el siguiente y deja rastro
solid(0, 0, 0)
  .add(src(s0).scale(alejar(0)).modulate(src(s1), 0.04), peso(0))
  .add(src(s1).scale(alejar(1)).modulate(src(s2), 0.04), peso(1))
  .add(src(s2).scale(alejar(2)).modulate(src(s3), 0.03), peso(2))
  .add(src(s3).scale(alejar(3)).modulateScale(src(s0), 0.05), peso(3))
  .blend(src(o1).scale(0.994), 0.3)
  .out(o1)

// acabado de cine: grano, parpadeo de proyector y viñeta
src(o1)
  .saturate(() => modoCine ? 0 : 0.82)
  .contrast(1.35)
  .brightness(() => -0.04 + (Math.random() - 0.5) * 0.025)  // parpadeo
  .color(1.06, 1.0, 0.9)                                     // plata cálida
  .add(src(o1).luma(0, 0.25).invert().color(0, 0.04, 0.09), 0.2) // sombras frías
  .scrollY(() => (Math.random() - 0.5) * 0.0015)             // vaivén
  .add(noise(1200, 9), 0.06)                                 // grano
  .mult(shape(64, 0.72, 0.65), 0.65)                         // viñeta
  .out(o0)
render(o0)

// audio de fondo: suena con el primer clic o tecla · ctrl + m lo apaga y lo enciende
audioURL = "https://raw.githubusercontent.com/saralunarm-cpu/hydra-musica/main/audios/everything.mp3"
if (window.fondo) fondo.pause()
fondo = new Audio(audioURL)
fondo.crossOrigin = "anonymous"
fondo.loop = true
ctxAudio = window.ctxAudio || new AudioContext()
ganancia = ctxAudio.createGain()
ganancia.gain.value = 2.5   // volumen, 1 = original
ctxAudio.createMediaElementSource(fondo).connect(ganancia).connect(ctxAudio.destination)
encender = () => { ctxAudio.resume(); fondo.play().catch(() => {}) }
apagado = false
window.onpointerdown = () => { if (!apagado) encender() }
window.onkeydown = (e) => {
  if (e.ctrlKey && e.key.toLowerCase() == "m") { e.preventDefault(); apagado = !apagado; apagado ? fondo.pause() : encender() }
  else if (!apagado) encender()
}
encender()