const CONFIG = {
  nombre: "Nombre del Festejado",
  fechaEvento: "2027-03-20T17:00:00",
  bienvenida: "Hoy cumplo un sueño y quiero compartirlo contigo.",

  fotoPortada: "",
  fotos: [],
  musica: "",

  iglesia: {
    nombre: "Nombre de la iglesia",
    direccion: "Calle y número, Ciudad",
    hora: "5:00 PM",
    mapa: ""
  },

  salon: {
    nombre: "Nombre del salón",
    direccion: "Calle y número, Ciudad",
    hora: "8:00 PM",
    mapa: ""
  },

  vestimenta: {
    tipo: "Formal",
    nota: "Traje o atuendo elegante. Tonos oscuros, azul marino o gris."
  },

  whatsapp: "520000000000",
  mensajeWhatsapp: "Hola, confirmo mi asistencia a los XV años de {nombre}. Somos {personas} persona(s).",
  rsvpTexto: "Tu presencia hará este día aún más especial. Confírmala antes de la fecha del evento.",
  gracias: "Gracias por acompañarme en este día tan especial."
};


const $ = (id) => document.getElementById(id);
const fechaEvento = new Date(CONFIG.fechaEvento);


function crearFotoProvisional(numero) {
  const colores = [
    ["#16294f", "#070b17"],
    ["#0d1b3a", "#2a3f6e"],
    ["#1b2b4d", "#05070f"],
    ["#23365e", "#0a1226"]
  ][numero % 4];

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${colores[0]}"/>
          <stop offset="1" stop-color="${colores[1]}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="1000" fill="url(#g)"/>
      <circle cx="400" cy="400" r="120" fill="#c9a45c" fill-opacity=".25"/>
      <path d="M130 1000c0-230 120-340 270-340s270 110 270 340z" fill="#c9a45c" fill-opacity=".25"/>
      <text x="400" y="880" text-anchor="middle" font-family="Georgia,serif" font-size="46" fill="#e8d5a3">Foto ${numero + 1}</text>
    </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function crearLinkMapa(lugar) {
  if (lugar.mapa) return lugar.mapa;
  const busqueda = encodeURIComponent(lugar.nombre + " " + lugar.direccion);
  return "https://www.google.com/maps/search/?api=1&query=" + busqueda;
}

function crearLinkWhatsapp() {
  const mensaje = CONFIG.mensajeWhatsapp
    .replace("{nombre}", CONFIG.nombre)
    .replace("{personas}", "__");
  return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(mensaje);
}


function llenarTextos() {
  const fechaLarga = fechaEvento.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  $("nombre").textContent = CONFIG.nombre;
  $("nombreFinal").textContent = CONFIG.nombre;
  $("fechaTexto").textContent = fechaLarga;
  $("fechaFinal").textContent = fechaLarga;
  $("bienvenida").textContent = CONFIG.bienvenida;
  $("gracias").textContent = CONFIG.gracias;
  $("rsvpTexto").textContent = CONFIG.rsvpTexto;

  $("fotoPortada").style.backgroundImage = `url("${CONFIG.fotoPortada || crearFotoProvisional(1)}")`;

  $("igNombre").textContent = CONFIG.iglesia.nombre;
  $("igDir").textContent = CONFIG.iglesia.direccion;
  $("igHora").textContent = CONFIG.iglesia.hora;
  $("igMapa").href = crearLinkMapa(CONFIG.iglesia);

  $("saNombre").textContent = CONFIG.salon.nombre;
  $("saDir").textContent = CONFIG.salon.direccion;
  $("saHora").textContent = CONFIG.salon.hora;
  $("saMapa").href = crearLinkMapa(CONFIG.salon);

  $("vestimenta").textContent = CONFIG.vestimenta.tipo;
  $("vestNota").textContent = CONFIG.vestimenta.nota;

  $("rsvp").href = crearLinkWhatsapp();
}


function iniciarContador() {
  function actualizar() {
    let resto = Math.max(0, fechaEvento - new Date());

    const dias = Math.floor(resto / 86400000);
    resto %= 86400000;
    const horas = Math.floor(resto / 3600000);
    resto %= 3600000;
    const minutos = Math.floor(resto / 60000);
    const segundos = Math.floor((resto % 60000) / 1000);

    $("cd").textContent = dias;
    $("ch").textContent = String(horas).padStart(2, "0");
    $("cm").textContent = String(minutos).padStart(2, "0");
    $("cs").textContent = String(segundos).padStart(2, "0");
  }

  actualizar();
  setInterval(actualizar, 1000);
}


function iniciarCarrusel() {
  const fotos = CONFIG.fotos.length
    ? CONFIG.fotos
    : [0, 1, 2, 3].map(crearFotoProvisional);

  const pista = $("pista");
  const puntos = $("puntos");
  const carrusel = $("carrusel");
  let posicion = 0;
  let temporizador;
  let inicioToque = null;

  fotos.forEach((ruta, i) => {
    const imagen = document.createElement("img");
    imagen.src = ruta;
    imagen.alt = "Foto " + (i + 1);
    imagen.draggable = false;
    pista.appendChild(imagen);

    const punto = document.createElement("button");
    punto.setAttribute("aria-label", "Foto " + (i + 1));
    punto.onclick = () => irA(i, true);
    puntos.appendChild(punto);
  });

  function irA(numero, esManual) {
    posicion = (numero + fotos.length) % fotos.length;
    pista.style.transform = `translateX(${-posicion * 100}%)`;

    [...puntos.children].forEach((punto, i) => {
      punto.classList.toggle("on", i === posicion);
    });

    if (esManual) reiniciarAutomatico();
  }

  function reiniciarAutomatico() {
    clearInterval(temporizador);
    temporizador = setInterval(() => irA(posicion + 1), 5000);
  }

  $("ant").onclick = () => irA(posicion - 1, true);
  $("sig").onclick = () => irA(posicion + 1, true);

  carrusel.addEventListener("pointerdown", (e) => {
    inicioToque = e.clientX;
  });

  carrusel.addEventListener("pointerup", (e) => {
    if (inicioToque === null) return;
    const distancia = e.clientX - inicioToque;
    inicioToque = null;
    if (Math.abs(distancia) > 40) {
      irA(posicion + (distancia < 0 ? 1 : -1), true);
    }
  });

  carrusel.addEventListener("pointercancel", () => {
    inicioToque = null;
  });

  irA(0);
  reiniciarAutomatico();
}


function iniciarAparicionAlDeslizar() {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("vis");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".rev").forEach((seccion) => observador.observe(seccion));
}


let contextoAudio = null;
let volumenGeneral = null;
let reproductor = null;
let sonando = false;

function crearMusicaSintetica() {
  contextoAudio = new (window.AudioContext || window.webkitAudioContext)();

  volumenGeneral = contextoAudio.createGain();
  volumenGeneral.gain.value = 0;
  volumenGeneral.connect(contextoAudio.destination);

  const eco = contextoAudio.createDelay(1);
  eco.delayTime.value = 0.42;
  const retroalimentacion = contextoAudio.createGain();
  retroalimentacion.gain.value = 0.38;
  eco.connect(retroalimentacion);
  retroalimentacion.connect(eco);
  eco.connect(volumenGeneral);

  const acordes = [
    [220, 261.63, 329.63],
    [174.61, 220, 261.63],
    [261.63, 329.63, 392],
    [196, 246.94, 293.66]
  ];
  const patronArpegio = [0, 1, 2, 1, 2, 1, 0, 2];
  let compasActual = 0;

  function tocarNota(frecuencia, inicio, duracion, volumen, tipoOnda) {
    const oscilador = contextoAudio.createOscillator();
    const ganancia = contextoAudio.createGain();

    oscilador.type = tipoOnda;
    oscilador.frequency.value = frecuencia;

    ganancia.gain.setValueAtTime(0, inicio);
    ganancia.gain.linearRampToValueAtTime(volumen, inicio + 0.06);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

    oscilador.connect(ganancia);
    ganancia.connect(volumenGeneral);
    ganancia.connect(eco);
    oscilador.start(inicio);
    oscilador.stop(inicio + duracion + 0.1);
  }

  function tocarCompas() {
    const acorde = acordes[compasActual % acordes.length];
    const inicio = contextoAudio.currentTime + 0.05;

    acorde.forEach((frecuencia) => tocarNota(frecuencia / 2, inicio, 4.2, 0.05, "sine"));
    patronArpegio.forEach((indice, i) => {
      tocarNota(acorde[indice] * 2, inicio + i * 0.5, 1.6, 0.035, "triangle");
    });

    compasActual++;
  }

  tocarCompas();
  setInterval(tocarCompas, 4000);
}

function reproducirMusica() {
  if (CONFIG.musica) {
    if (!reproductor) {
      reproductor = new Audio(CONFIG.musica);
      reproductor.loop = true;
      reproductor.volume = 0.6;
    }
    reproductor.play().catch(() => {});
  } else {
    if (!contextoAudio) crearMusicaSintetica();
    contextoAudio.resume();
    volumenGeneral.gain.cancelScheduledValues(contextoAudio.currentTime);
    volumenGeneral.gain.linearRampToValueAtTime(0.9, contextoAudio.currentTime + 2);
  }

  sonando = true;
  $("musica").classList.remove("mute");
}

function pausarMusica() {
  if (reproductor) reproductor.pause();

  if (contextoAudio) {
    volumenGeneral.gain.cancelScheduledValues(contextoAudio.currentTime);
    volumenGeneral.gain.linearRampToValueAtTime(0, contextoAudio.currentTime + 0.6);
  }

  sonando = false;
  $("musica").classList.add("mute");
}

function iniciarBotonesDeMusica() {
  $("musica").classList.add("mute");
  $("musica").onclick = () => (sonando ? pausarMusica() : reproducirMusica());

  $("abrir").onclick = () => {
    $("puerta").classList.add("off");
    document.body.classList.add("abierto");
    reproducirMusica();
  };
}


llenarTextos();
iniciarContador();
iniciarCarrusel();
iniciarAparicionAlDeslizar();
iniciarBotonesDeMusica();