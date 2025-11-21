// Selección de días (botones tipo .day-btn)
document.querySelectorAll('.day-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.toggle('active');
  });
});

document.getElementById("btnGuardar").addEventListener("click", (e) => {
  e.preventDefault();

  const medicamento = document.getElementById("medicamento").value.trim();
  const dosis = document.getElementById("dosis").value.trim();
  const hora = document.getElementById("hora").value.trim();

  // Días seleccionados usando data-day
  const diasSeleccionados = Array.from(document.querySelectorAll('.day-btn.active'))
                                 .map(btn => btn.dataset.day);

  if (!medicamento || !dosis || !hora || diasSeleccionados.length === 0) {
    alert("❌ Por favor, completa todos los campos y selecciona al menos un día.");
    return;
  }

  const alarmas = JSON.parse(localStorage.getItem('alarmas')) || [];

  // Nuevo ID automático
  const nuevoId = alarmas.length ? Math.max(...alarmas.map(a => a.id)) + 1 : 1;

  const nuevaAlarma = {
    id: nuevoId,
    medicamento,
    dosis,
    hora,
    dias: diasSeleccionados
  };

  alarmas.push(nuevaAlarma);
  localStorage.setItem('alarmas', JSON.stringify(alarmas));

  alert("✅ Nueva alarma añadida correctamente");
  window.location.href = 'index.html';
});

// Botón regresar
document.getElementById("btnRegresar").addEventListener("click", () => {
  window.location.href = 'index.html';
});

// Botón de inicio
document.getElementById("homeButton").addEventListener("click", () => {
  window.location.href = "index.html";
});
