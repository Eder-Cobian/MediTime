const dias = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

// Mostrar fecha
function mostrarFechaActual() {
  const fechaActual = new Date();
  const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const fechaFormateada = fechaActual.toLocaleDateString('es-ES', opciones);
  document.getElementById('fecha-actual').textContent = `Hoy es ${fechaFormateada}`;
}
mostrarFechaActual();

const alarmasSimuladas = [
  { id: 1, medicamento: 'Paracetamol', dosis: '1 pastilla', hora: '08:00 AM', dias: ['Lunes', 'Miércoles', 'Viernes'] },
  { id: 2, medicamento: 'Vitamina D', dosis: '1 cápsula', hora: '12:00 PM', dias: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'] }
];

if(!localStorage.getItem("alarmas")) {
  localStorage.setItem("alarmas", JSON.stringify(alarmasSimuladas));
}

function actualizarAlarmas() {
  const contenedor = document.getElementById('lista-alarmas');
  contenedor.innerHTML = '';

  const alarmas = JSON.parse(localStorage.getItem("alarmas")) || [];

  alarmas.forEach(alarma => {
    const icono = document.createElement("div");
    icono.textContent = "💊";
    icono.style.fontSize = "40px";
    icono.style.cursor = "pointer";
    icono.style.display = "inline-block";
    icono.style.margin = "10px";

    icono.addEventListener("click", () => mostrarDetalles(alarma));

    contenedor.appendChild(icono);
  });
}
actualizarAlarmas();

function actualizarProximaAlarma() {
  const alarmas = JSON.parse(localStorage.getItem("alarmas")) || [];
  if(alarmas.length == 0) {
    document.getElementById("proxima-alarma").textContent = "No hay alarmas programadas";
    document.getElementById("proxima-alarma-hora").textContent = "";
    return;
  }

  const ahora = new Date();
  const diaHoyIndex = ahora.getDay();
  const horaActual = ahora.getHours();
  const minutoActual = ahora.getMinutes();

  function horaEnMinutos(horaStr) {
    const [time, modifier] = horaStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  const ahoraEnMinutos = horaActual * 60 + minutoActual;

  let proxima = null;
  let diasHastaAlarma = null;

  for (let offset = 0; offset < 7; offset++) {
    const diaIndex = (diaHoyIndex + offset) % 7;
    const diaNombre = dias[diaIndex];

    const alarmasDelDia = alarmas.filter(a => a.dias.includes(diaNombre));
    alarmasDelDia.forEach(a => {
      const minutosAlarma = horaEnMinutos(a.hora);
      // Solo considerar alarmas futuras si es hoy
      if (offset === 0 && minutosAlarma <= ahoraEnMinutos) return;

      if (!proxima || (offset < diasHastaAlarma) || (offset === diasHastaAlarma && minutosAlarma < horaEnMinutos(proxima.hora))) {
        proxima = a;
        diasHastaAlarma = offset;
      }
    });

    if(proxima) break;
  }

   if(proxima) {
    document.getElementById("proxima-alarma").textContent = `${proxima.medicamento} - ${proxima.dosis}`;
    document.getElementById("proxima-alarma-hora").textContent = `${proxima.hora} (${dias[(diaHoyIndex + diasHastaAlarma) % 7]})`;
    
    // Guardar para los botones
    localStorage.setItem("proximaAlarma", JSON.stringify(proxima));
  } else {
    document.getElementById("proxima-alarma").textContent = "No hay alarmas próximas";
    document.getElementById("proxima-alarma-hora").textContent = "";
  }
}

document.getElementById("btnTomar").addEventListener("click", () => {
  const alarma = JSON.parse(localStorage.getItem("proximaAlarma"));
  if(alarma) {
    alert(`⏰ Has tomado ${alarma.medicamento} (${alarma.dosis})`);
  }
});

document.getElementById("btnEditar").addEventListener("click", () => {
  const alarma = JSON.parse(localStorage.getItem("proximaAlarma"));
  if(alarma) {
    localStorage.setItem("alarmaEnEdicion", JSON.stringify(alarma));
    window.location.href = "edit_alarm.html";
  }
});
actualizarProximaAlarma();

function mostrarDetalles(alarma) {
  const cuerpo = document.getElementById("modalCuerpo");
  cuerpo.innerHTML = `
    <p><strong>Medicamento:</strong> ${alarma.medicamento}</p>
    <p><strong>Dosis:</strong> ${alarma.dosis}</p>
    <p><strong>Hora:</strong> ${alarma.hora}</p>
    <p><strong>Días:</strong> ${alarma.dias.join(", ")}</p>
  `;
  localStorage.setItem("alarmaActual", JSON.stringify(alarma));
  $('#modalAlarma').modal('show');
}

function editarAlarma() {
  const alarma = JSON.parse(localStorage.getItem("alarmaActual"));

  if(alarma) {
    localStorage.setItem("alarmaEnEdicion", JSON.stringify(alarma));
    window.location.href = 'edit_alarm.html';
  }
}

function nuevaAlarma() {
  window.location.href = 'add_alarm.html';
}

// Activar alarma
function hora24(alarmaHora) {
  const [time, modifier] = alarmaHora.split(' ');
  let [hours, minutes] = time.split(':');
  hours = parseInt(hours, 10);
  if(modifier === 'PM' && hours !== 12) hours += 12;
  if(modifier === 'AM' && hours === 12) hours = 0;
  return `${hours.toString().padStart(2, '0')}:${minutes}`;
}


function revisarAlarmas() {
  const alarmas = JSON.parse(localStorage.getItem("alarmas")) || [];
  const ahora = new Date();
  const horaActual = ahora.getHours().toString().padStart(2, '0');
  const minutoActual = ahora.getMinutes().toString().padStart(2, '0');

  const diaHoy = dias[ahora.getDay()];

  alarmas.forEach(alarma => {
    const cambiarformato = hora24(alarma.hora);
    if (cambiarformato === `${horaActual}:${minutoActual}` && alarma.dias.includes(diaHoy)) {
      activarAlarma(alarma);
    }
  });
}

function activarAlarma(alarma) {
  /*
  const audio = new Audio('ringtone.mp3');
  audio.play();
  alert(`⏰ Es hora de tomar ${alarma.medicamento} - ${alarma.dosis}`);
  audio.pause();
  */

  const audio = new Audio('ringtone.mp3');
  audio.loop = true; // que se repita hasta que se cierre
  audio.play().catch(() => console.log("Audio bloqueado hasta interacción"));

  const div = document.createElement('div');
  div.innerHTML = `<p>⏰ Es hora de tomar ${alarma.medicamento} (${alarma.dosis})</p>
                   <button id="cerrarAlarma">Cerrar</button>`;
  div.style.position = 'fixed';
  div.style.top = '50%';
  div.style.left = '50%';
  div.style.transform = 'translate(-50%, -50%)';
  div.style.background = 'white';
  div.style.padding = '20px';
  div.style.border = '2px solid black';
  document.body.appendChild(div);

  document.getElementById('cerrarAlarma').addEventListener('click', () => {
    audio.pause();
    div.remove();
  });
}

setInterval(revisarAlarmas, 60000);
revisarAlarmas();