
const reglas = [
  { id: "nombre",   etiqueta: "Nombre completo",   ejemplo: "María López",
    re: /^[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}( [A-Za-zÁÉÍÓÚÑáéíóúñ]+)+$/,
    bien: "Nombre válido", mal: "Escribe nombre y apellido, solo letras" },
  { id: "correo",   etiqueta: "Correo electrónico", ejemplo: "usuario@dominio.com",
    re: /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/,
    bien: "Correo válido", mal: "Formato: usuario@dominio.com" },
  { id: "dui",      etiqueta: "DUI",                ejemplo: "01234567-8",
    re: /^\d{8}-\d$/,
    bien: "DUI con formato válido", mal: "8 dígitos, un guion y 1 dígito" },
  { id: "telefono", etiqueta: "Teléfono",           ejemplo: "7123-4567",
    re: /^[267]\d{3}-?\d{4}$/,
    bien: "Teléfono válido", mal: "8 dígitos que empiecen con 2, 6 o 7" },
  { id: "clave",    etiqueta: "Contraseña",         ejemplo: "Mínimo 8 caracteres",
    re: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/,
    bien: "Contraseña segura", mal: "8+ caracteres con minúscula, mayúscula, número y símbolo" },
  { id: "web",      etiqueta: "Sitio web",          ejemplo: "https://ejemplo.com",
    re: /^https?:\/\/[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(\/\S*)?$/,
    bien: "URL válida", mal: "Debe empezar con http:// o https://" }
];


const contenedor = document.getElementById("campos");
reglas.forEach(function (r) {
  contenedor.innerHTML +=
    '<label for="' + r.id + '">' + r.etiqueta + '</label>' +
    '<input type="text" id="' + r.id + '" placeholder="' + r.ejemplo + '" autocomplete="off">' +
    '<p class="mensaje" id="msg-' + r.id + '"></p>' +
    '<span class="patron">' + r.re.toString() + '</span>';
});


function validar(r, forzar) {
  const campo = document.getElementById(r.id);
  const msg = document.getElementById("msg-" + r.id);
  const valor = campo.value.trim();

  if (valor === "" && !forzar) {         
    campo.className = ""; msg.textContent = ""; msg.className = "mensaje";
    return false;
  }
  const valido = r.re.test(valor);
  campo.className = valido ? "ok" : "error";
  msg.textContent = valido ? r.bien : r.mal;
  msg.className = "mensaje " + (valido ? "ok" : "error");
  return valido;
}


reglas.forEach(function (r) {
  document.getElementById(r.id).addEventListener("input", function () { validar(r, false); });
});


document.getElementById("formulario").addEventListener("submit", function (e) {
  e.preventDefault();
  const malos = reglas.filter(function (r) { return !validar(r, true); });
  document.getElementById("resultado-form").textContent = malos.length === 0
    ? "Todos los campos son correctos."
    : "Faltan por corregir: " + malos.map(function (r) { return r.etiqueta; }).join(", ") + ".";
});


document.getElementById("formulario").addEventListener("reset", function () {
  setTimeout(function () {
    reglas.forEach(function (r) {
      document.getElementById(r.id).className = "";
      document.getElementById("msg-" + r.id).textContent = "";
    });
    document.getElementById("resultado-form").textContent = "";
  }, 0);
});


const ejemplos = [
  { patron: "[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+", texto: "Escríbeme a ana@correo.com o a luis.perez@mail.com" },
  { patron: "\\b[267]\\d{3}-?\\d{4}\\b",       texto: "Llama al 7123-4567 o al 22223333. No al 1234-5678." },
  { patron: "\\b\\d{2}/\\d{2}/\\d{4}\\b",      texto: "Entrega el 05/12/2026 y revisión el 10/12/2026." },
  { patron: "#\\w+",                           texto: "Estudiando #JavaScript y #regex" }
];


function escapar(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function probar() {
  const texto = document.getElementById("texto").value;
  const conteo = document.getElementById("conteo");
  const vista = document.getElementById("vista");
  const vistaRep = document.getElementById("vista-reemplazo");


  let flags = "g";
  document.querySelectorAll(".flags input:checked").forEach(function (c) { flags += c.value; });

  let re;
  try {
    re = new RegExp(document.getElementById("patron").value, flags);
  } catch (error) {
    conteo.textContent = "Patrón inválido: " + error.message;
    vista.innerHTML = escapar(texto);
    vistaRep.textContent = "";
    return;
  }

  
  const coincidencias = Array.from(texto.matchAll(re)).filter(function (m) { return m[0] !== ""; });
  conteo.textContent = coincidencias.length + " coincidencia(s)";

 
  let html = "", ultimo = 0;
  coincidencias.forEach(function (m) {
    html += escapar(texto.slice(ultimo, m.index)) + "<mark>" + escapar(m[0]) + "</mark>";
    ultimo = m.index + m[0].length;
  });
  vista.innerHTML = html + escapar(texto.slice(ultimo));

  
  const reemplazo = document.getElementById("reemplazo").value;
  vistaRep.textContent = reemplazo === "" ? "" : texto.replace(re, reemplazo);
}


document.getElementById("ejemplo").addEventListener("change", function () {
  if (this.value === "") return;
  const e = ejemplos[this.value];
  document.getElementById("patron").value = e.patron;
  document.getElementById("texto").value = e.texto;
  probar();
});


["patron", "texto", "reemplazo"].forEach(function (id) {
  document.getElementById(id).addEventListener("input", probar);
});
document.querySelectorAll(".flags input").forEach(function (c) {
  c.addEventListener("change", probar);
});
probar();
