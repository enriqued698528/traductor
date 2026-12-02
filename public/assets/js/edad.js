function calcularEdad(fechaNacimiento) {
  // 1. Obtener la fecha actual
  const hoy = new Date();
  // 2. Crear un objeto Date para la fecha de nacimiento
  const nacimiento = new Date(fechaNacimiento);

  // 3. Calcular la diferencia de años
  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  // 4. Obtener el mes actual y el mes de nacimiento (0-11)
  const mesActual = hoy.getMonth();
  const mesNacimiento = nacimiento.getMonth();

  // 5. Obtener el día actual y el día de nacimiento
  const diaActual = hoy.getDate();
  const diaNacimiento = nacimiento.getDate();

  // 6. Ajustar la edad si el cumpleaños aún no ha pasado este año
  // Si el mes actual es menor que el mes de nacimiento, o
  // si el mes es el mismo pero el día actual es menor que el día de nacimiento
  if (mesActual < mesNacimiento || (mesActual === mesNacimiento && diaActual < diaNacimiento)) {
    edad--; // Restar un año
  }

  return edad;
}

// --- Ejemplo de uso ---
const fechaNacimientoUsuario = "1969-10-09"; // Formato 'YYYY-MM-DD'
const miEdad = calcularEdad(fechaNacimientoUsuario);
document.getElementById("edad").innerText = miEdad; // Actualiza el contenido del elemento con id "edad"
console.log(`Tu edad es: ${miEdad} años`); // Mostrará la edad calculada