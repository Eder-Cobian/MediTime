const alarma = JSON.parse(localStorage.getItem("alarmaEnEdicion"));
const alarmas = JSON.parse(localStorage.getItem("alarmas")) || [];

// =============================
// CARGAR DATOS EN EL FORMULARIO
// =============================
if (alarma) {
  document.getElementById("medicamento").value = alarma.medicamento;
  document.getElementById("dosis").value = alarma.dosis;
  document.getElementById("hora").value = alarma.hora;

  // Activar los botones correctos de días
  if (alarma.dias) {
    alarma.dias.forEach(dia => {
      const btn = document.querySelector(`.day-btn[data-day="${dia[0]}"]`);
      if (btn) btn.classList.add("active");
    });
  }
}

// =============================
// ELEGIR DÍAS (BOTONES)
// =============================
document.querySelectorAll('.day-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.classList.toggle('active');
  });
});

// =============================
// GUARDAR CAMBIOS
// =============================
document.getElementById("btnGuardar").addEventListener("click", (e) => {
  e.preventDefault();

  const medicamento = document.getElementById("medicamento").value.trim();
  const dosis = document.getElementById("dosis").value.trim();
  const hora = document.getElementById("hora").value.trim();

  const diasSeleccionados = Array.from(document.querySelectorAll('.day-btn.active'))
    .map(btn => {
      const letra = btn.dataset.day;
      return {
        L: "Lunes",
        M: "Martes",
        X: "Miércoles",
        J: "Jueves",
        V: "Viernes",
        S: "Sábado",
        D: "Domingo"
      }[letra];
    });

  if (!medicamento || !dosis || !hora || diasSeleccionados.length === 0) {
    alert("❌ Por favor, completa todos los campos y selecciona al menos un día.");
    return;
  }

  const index = alarmas.findIndex(a => a.id === alarma.id);

  if (index !== -1) {
    alarmas[index] = {
      ...alarma,
      medicamento,
      dosis,
      hora,
      dias: diasSeleccionados
    };

    localStorage.setItem("alarmas", JSON.stringify(alarmas));
    alert("✅ Alarma actualizada correctamente");
    window.location.href = "index.html";
  } else {
    alert("❌ Error al actualizar la alarma");
  }
});

// =============================
// BORRAR ALARMA
// =============================
document.getElementById("btnBorrar").addEventListener("click", () => {
  if (confirm("¿Estás seguro de que deseas borrar esta alarma?")) {
    const nuevas = alarmas.filter(a => a.id !== alarma.id);
    localStorage.setItem("alarmas", JSON.stringify(nuevas));
    localStorage.removeItem("alarmaEnEdicion");

    alert("✅ Alarma borrada correctamente");
    setTimeout(() => window.location.href = "index.html", 300);
  }
});

// =============================
// BOTONES DE NAVEGACIÓN
// =============================
document.getElementById("btnRegresar").addEventListener("click", () => {
  window.location.href = "index.html";
});

document.getElementById("homeButton").addEventListener("click", () => {
  window.location.href = "index.html";
});
